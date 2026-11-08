import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  collection,
  addDoc,
} from "firebase/firestore";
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

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Initialize Analytics safely in browser environments
export let analytics: Analytics | null = null;
if (typeof window !== "undefined") {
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

/**
 * Persist the global store customization state to Firestore (`satuco_config/main`).
 */
export async function saveStoreConfigToFirebase(state: unknown): Promise<void> {
  try {
    const cleanData = sanitizeForFirestore(state);
    await setDoc(
      doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID),
      {
        ...(cleanData as Record<string, unknown>),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("Error guardando configuración en Firebase Firestore:", err);
  }
}

/**
 * Subscribe to real-time updates of the store configuration in Firestore.
 */
export function subscribeToStoreConfig(
  onData: (data: Record<string, unknown>) => void
): () => void {
  const docRef = doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as Record<string, unknown>);
      }
    },
    (err) => {
      console.warn("Error escuchando configuración en Firebase Firestore:", err);
    }
  );
}

/**
 * Save a customer order to Firestore (`orders/{orderId}`).
 */
export async function saveOrderToFirebase(
  order: DeliveryOrder,
  transactionId?: string
): Promise<void> {
  try {
    const cleanOrder = sanitizeForFirestore(order);
    await setDoc(doc(db, "orders", order.orderId), {
      ...cleanOrder,
      transactionId: transactionId || null,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Error guardando pedido en Firebase Firestore:", err);
  }
}

/**
 * Fetch an order by its ID (`SAT-XXXXX`) from Firestore (`orders/{orderId}`).
 */
export async function getOrderFromFirebase(
  orderId: string
): Promise<DeliveryOrder | null> {
  try {
    const normalizedId = orderId.trim().toUpperCase();
    const snap = await getDoc(doc(db, "orders", normalizedId));
    if (snap.exists()) {
      return snap.data() as DeliveryOrder;
    }
    return null;
  } catch (err) {
    console.warn("Error consultando pedido en Firebase Firestore:", err);
    return null;
  }
}

/**
 * Save a new guest review to Firestore (`reviews/{review.id}`).
 */
export async function saveReviewToFirebase(review: Testimonial): Promise<void> {
  try {
    const cleanReview = sanitizeForFirestore(review);
    await setDoc(doc(db, "reviews", review.id), {
      ...cleanReview,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Error guardando reseña en Firebase Firestore:", err);
  }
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
  try {
    await addDoc(collection(db, "catering_requests"), {
      ...sanitizeForFirestore(request),
      status: "pendiente",
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Error guardando solicitud de evento en Firebase Firestore:", err);
  }
}

