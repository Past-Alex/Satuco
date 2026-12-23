import { collection, deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { collectStrings, mapStrings } from '../utils/config';
import { MAX_PHOTO_CHARS, shrinkPhoto } from '../utils/photo';
import { db } from './firebase';

// Every uploaded photo lives in its own document; the configuration keeps "photo:{id}".
// This is the only file that knows where photos are stored.

const COLLECTION = 'satuco_images';
const PREFIX = 'photo:';
const CACHE_NAME = 'satuco-photos';

const loaded = new Map<string, string>();
const loading = new Map<string, Promise<string>>();
const uploaded = new Map<string, string>();

export const isPhotoRef = (src?: string) => Boolean(src?.startsWith(PREFIX));
const isEmbedded = (text: string) => text.startsWith('data:image/');

/** The photo if it is already in memory. */
export const loadedPhoto = (ref: string) => loaded.get(ref);

export const photoIdsIn = (config: unknown) => [...collectStrings(config, isPhotoRef)].map((ref) => ref.slice(PREFIX.length));

// Photos never change once saved, so the browser keeps them between visits.
async function browserCache(): Promise<Cache | null> {
  try {
    return typeof caches === 'undefined' ? null : await caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

async function fetchPhoto(ref: string): Promise<string> {
  const id = ref.slice(PREFIX.length);
  const cache = await browserCache();
  const saved = await cache?.match(`/${CACHE_NAME}/${id}`);
  if (saved) return saved.text();

  const data = (await getDoc(doc(db, COLLECTION, id))).data()?.data;
  if (typeof data !== 'string') throw new Error(`Photo ${id} not found`);
  void cache?.put(`/${CACHE_NAME}/${id}`, new Response(data)).catch(() => undefined);
  return data;
}

export function loadPhoto(ref: string): Promise<string> {
  const cached = loaded.get(ref);
  if (cached) return Promise.resolve(cached);
  let pending = loading.get(ref);
  if (!pending) {
    pending = fetchPhoto(ref).then((data) => {
      loaded.set(ref, data);
      return data;
    });
    pending.catch(() => undefined).finally(() => loading.delete(ref));
    loading.set(ref, pending);
  }
  return pending;
}

/** Address of any photo, uploaded or not, ready for a download link. */
export const photoAddress = async (src: string) => (isPhotoRef(src) ? loadPhoto(src) : src);

async function savePhoto(data: string): Promise<string> {
  const target = doc(collection(db, COLLECTION));
  await setDoc(target, { data, createdAt: serverTimestamp() });
  const ref = PREFIX + target.id;
  loaded.set(ref, data);
  return ref;
}

/** Reduces a photo chosen by the owner, saves it and returns its reference. */
export async function uploadPhoto(file: Blob, maxSide?: number): Promise<string> {
  return savePhoto(await shrinkPhoto(file, maxSide));
}

async function upload(embedded: string): Promise<string> {
  const known = uploaded.get(embedded);
  if (known) return known;

  let data = embedded;
  if (!/^data:image\/(webp|jpeg);base64,/.test(data) || data.length > MAX_PHOTO_CHARS) {
    data = await shrinkPhoto(await (await fetch(embedded)).blob());
  }
  const ref = await savePhoto(data);
  uploaded.set(embedded, ref);
  return ref;
}

/** Uploads the photos still embedded in a configuration and leaves a reference in their place. */
export async function storePhotos<T>(config: T): Promise<T> {
  const refs = new Map<string, string>();
  for (const embedded of collectStrings(config, isEmbedded)) refs.set(embedded, await upload(embedded));
  return refs.size > 0 ? mapStrings(config, (text) => refs.get(text) ?? text) : config;
}

/** The opposite: a copy of the configuration that carries its own photos. */
export async function embedPhotos<T>(config: T): Promise<T> {
  const photos = new Map<string, string>();
  for (const ref of collectStrings(config, isPhotoRef)) photos.set(ref, await loadPhoto(ref));
  return mapStrings(config, (text) => photos.get(text) ?? text);
}

/** Forgets a photo nobody uses. A leftover is harmless, so a failure is not reported. */
export async function deletePhotos(ids: string[]): Promise<void> {
  for (const [embedded, ref] of uploaded) {
    if (ids.includes(ref.slice(PREFIX.length))) uploaded.delete(embedded);
  }
  await Promise.allSettled(ids.map((id) => deleteDoc(doc(db, COLLECTION, id))));
}
