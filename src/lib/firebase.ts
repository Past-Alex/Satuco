import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  deleteDoc,
  onSnapshot,
  collection,
  query,
  orderBy,
  limit,
  updateDoc,
  addDoc,
  serverTimestamp,
  connectFirestoreEmulator,
} from "firebase/firestore";
import {
  getAuth,
  connectAuthEmulator,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { buildOrderDetail } from "../utils/orderMessage";
import { DeliveryOrder, Testimonial } from "../types/restaurant";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyD0DK3uE_OnoCRU2Wwb32CFs7DmpafkBtM",
  authDomain: "satucoweb.firebaseapp.com",
  projectId: "satucoweb",
  storageBucket: "satucoweb.firebasestorage.app",
  messagingSenderId: "306476700194",
  appId: "1:306476700194:web:1f9d60f914034bd52d307b",
  measurementId: "G-S4GL19S6D0",
};

// `VITE_USE_FIREBASE_EMULATORS=true` keeps local tests away from the real store.
export const useEmulators =
  import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true";

// Initialize Firebase
export const app = initializeApp(
  useEmulators ? { ...firebaseConfig, projectId: "demo-satuco" } : firebaseConfig
);
export const db = getFirestore(app);
export const auth = getAuth(app);

if (useEmulators) {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
}

// Initialize Analytics safely in browser environments
export let analytics: Analytics | null = null;
if (typeof window !== "undefined" && !useEmulators) {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics errors when blocked by browser privacy extensions
    });
}

// Firestore document reference for global store configuration (Admin Panel)
export const STORE_CONFIG_COLLECTION = "satuco_config";
export const STORE_CONFIG_DOC_ID = "main";

/**
 * Removes undefined values recursively so Firestore setDoc never rejects an object.
 */
function sanitizeForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

const STORE_CONFIG_FIELDS = [
  'restaurantInfo', 'pricingRules', 'promoCards', 'coupons', 'sectionHeaders', 'hero',
  'theme', 'dishes', 'packs', 'sauces', 'faqs', 'craftSecrets', 'testimonials', 'oven',
  'deunaConfig', 'sectionsOrder', 'customSections', 'branches', 'galleryItems',
] as const;

function pickConfigFields(source: Record<string, unknown>): Record<string, unknown> {
  // Only known fields: never carry legacy secrets such as the old `adminPin`.
  return Object.fromEntries(
    STORE_CONFIG_FIELDS.filter((field) => source[field] !== undefined).map((field) => [field, source[field]])
  );
}

const draftDoc = () => doc(db, STORE_CONFIG_COLLECTION, "draft");

/** Replaces what customers see (`satuco_config/main`). Rejects when Firestore refuses the write. */
export async function publishStoreConfig(state: object): Promise<void> {
  await setDoc(doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID), {
    ...sanitizeForFirestore(pickConfigFields(state as Record<string, unknown>)),
    updatedAt: serverTimestamp(),
  });
}

/** Unpublished changes (`satuco_config/draft`), visible to admins only. */
export async function loadDraft(): Promise<{ config: Record<string, unknown>; photoIds: string[] } | null> {
  const snapshot = await getDocFromServer(draftDoc());
  const data = snapshot.data();
  return data ? { config: pickConfigFields(data), photoIds: data.photoIds ?? [] } : null;
}

export async function saveDraft(state: object, photoIds: string[]): Promise<void> {
  await setDoc(draftDoc(), {
    ...sanitizeForFirestore(pickConfigFields(state as Record<string, unknown>)),
    photoIds,
    updatedAt: serverTimestamp(),
  });
}

export function deleteDraft(): Promise<void> {
  return deleteDoc(draftDoc());
}

/** Reviews sent by customers, waiting for an admin to publish them. */
export async function loadReviews(): Promise<Testimonial[]> {
  const snapshot = await getDocs(collection(db, "reviews"));
  return snapshot.docs.map((entry) => {
    const { createdAt, ...review } = entry.data();
    return review as Testimonial;
  });
}

export function deleteReview(id: string): Promise<void> {
  return deleteDoc(doc(db, "reviews", id));
}

/**
 * Subscribe to real-time updates of the store configuration in Firestore.
 * `onSynced` fires once the server (not the local cache) has answered.
 */
export function subscribeToStoreConfig(
  onData: (data: Record<string, unknown>) => void,
  onSynced: () => void
): () => void {
  const docRef = doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID);
  return onSnapshot(
    docRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.exists()) {
        onData(pickConfigFields(snapshot.data()));
      }
      if (!snapshot.metadata.fromCache) onSynced();
    },
    (err) => {
      console.warn("Error escuchando configuración en Firebase Firestore:", err);
    }
  );
}

// ---------------------------------------------------------------------------
// Admin access: Firebase Auth account + a document in `admins/{uid}`.
// The real protection is firestore.rules; this only decides what the UI shows.
// ---------------------------------------------------------------------------

async function isAdminUser(user: User): Promise<boolean> {
  return (await getDoc(doc(db, "admins", user.uid))).exists();
}

export function watchAdminSession(onChange: (isAdmin: boolean) => void): () => void {
  return onAuthStateChanged(auth, async (user) => {
    let admin = false;
    if (user) {
      try {
        admin = await isAdminUser(user);
      } catch (err) {
        console.warn("No se pudo comprobar el acceso de administrador:", err);
      }
    }
    // Ignore stale answers if the session changed while checking.
    if (auth.currentUser === user) onChange(admin);
  });
}

/** Returns null on success, or a message to show to the user. */
export async function signInAdmin(email: string, password: string): Promise<string | null> {
  try {
    await setPersistence(auth, browserSessionPersistence);
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (await isAdminUser(user)) return null;
    await signOut(auth);
    return "Esta cuenta no tiene permiso de administrador.";
  } catch (err) {
    const code = (err as { code?: string }).code || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(code)) {
      return "Correo o contraseña incorrectos.";
    }
    if (code === "auth/too-many-requests") {
      return "Demasiados intentos. Espera unos minutos.";
    }
    console.warn("Error de acceso de administrador:", err);
    if (auth.currentUser) await signOut(auth).catch(() => undefined);
    return "No se pudo iniciar sesión. Revisa la conexión y la configuración de Firebase.";
  }
}

export function signOutAdmin(): Promise<void> {
  return signOut(auth);
}

/**
 * Save a customer order to Firestore (`orders/{orderId}`), always as unpaid.
 * Rejects when the order was not stored, so the checkout never shows a false success.
 */
export async function saveOrderToFirebase(order: DeliveryOrder): Promise<void> {
  const { items, packItems, sauceItems, createdAt, bakingStylePreference, ...fields } = order;
  await setDoc(doc(db, "orders", order.orderId), {
    ...sanitizeForFirestore(fields),
    detail: buildOrderDetail(order).slice(0, 6000),
    createdAt: serverTimestamp(),
  });
}

/** An order as it is stored: the products are already written as text. */
export type StoredOrder = Omit<DeliveryOrder, "items" | "packItems" | "sauceItems" | "bakingStylePreference" | "createdAt"> & {
  detail: string;
  date: Date | null;
};

/** Latest orders, live. Only for admins. */
export function watchOrders(onOrders: (orders: StoredOrder[]) => void, onError: () => void): () => void {
  return onSnapshot(
    query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(50)),
    (snapshot) =>
      onOrders(
        snapshot.docs.map((entry) => {
          const { createdAt, updatedAt, ...order } = entry.data();
          return { ...order, date: createdAt?.toDate?.() ?? null } as StoredOrder;
        })
      ),
    (err) => {
      console.error("No se pudieron leer los pedidos:", err);
      onError();
    }
  );
}

export function updateOrder(orderId: string, data: Partial<Pick<DeliveryOrder, "status" | "paymentStatus">>): Promise<void> {
  return updateDoc(doc(db, "orders", orderId), { ...data, updatedAt: serverTimestamp() });
}

/**
 * Save a new guest review to Firestore (`reviews/{review.id}`).
 */
export async function saveReviewToFirebase(review: Testimonial): Promise<void> {
  await setDoc(doc(db, "reviews", review.id), {
    ...sanitizeForFirestore(review),
    createdAt: serverTimestamp(),
  });
}

/**
 * Save a private catering / event quote request to Firestore (`catering_requests`).
 */
export async function saveCateringRequestToFirebase(request: {
  name: string;
  phone: string;
  date: string;
  guests: number;
  needSommelier: boolean;
  recommendedEmpanadas: number;
  estimatedPrice: number;
}): Promise<void> {
  await addDoc(collection(db, "catering_requests"), {
    ...sanitizeForFirestore(request),
    status: "pendiente",
    createdAt: serverTimestamp(),
  });
}

