import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppCustomizationState, INITIAL_STATE, mergeConfig } from '../data/defaultConfig';
import { deleteDraft, loadDraft, publishStoreConfig, saveDraft } from '../lib/firebase';
import { deletePhotos, photoIdsIn, storePhotos, uploadPhoto } from '../lib/photos';
import { findProblems, sameConfig } from '../utils/config';

export type DraftStatus = 'loading' | 'unavailable' | 'saved' | 'saving' | 'failed';
export type ConfigChange = (config: AppCustomizationState) => Partial<AppCustomizationState>;

const SAVE_DELAY = 700;
const MAX_UNDO = 100;

/** Firestore waits forever without connection; the owner needs an answer. */
const withTimeout = <T,>(promise: Promise<T>): Promise<T> =>
  Promise.race([promise, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 15_000))]);

/**
 * Unpublished changes of the admin. Every change is saved by itself in `satuco_config/draft`;
 * customers keep seeing `published` until `publish` succeeds.
 */
export function useDraft(published: AppCustomizationState, active: boolean, readOnly: boolean) {
  const [draft, setDraft] = useState<AppCustomizationState | null>(null);
  const [status, setStatus] = useState<DraftStatus>('loading');
  const [undoCount, setUndoCount] = useState(0);

  const latest = useRef<AppCustomizationState | null>(null);
  const publishedRef = useRef(published);
  publishedRef.current = published;
  const ready = useRef(false);
  const history = useRef<AppCustomizationState[]>([]);
  /** Every photo this draft has used, so the leftovers can be deleted */
  const photoIds = useRef(new Set<string>());
  const unsaved = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const running = useRef<Promise<boolean> | null>(null);
  const session = useRef(0);

  const load = useCallback(async () => {
    const current = ++session.current;
    setStatus('loading');
    try {
      const saved = await withTimeout(loadDraft());
      if (session.current !== current) return;
      if (saved) {
        const config = mergeConfig(INITIAL_STATE, saved.config);
        photoIds.current = new Set(saved.photoIds);
        if (!sameConfig(config, publishedRef.current)) {
          latest.current = config;
          setDraft(config);
        } else if (!readOnly) {
          // Already published: only photos nobody uses are left
          const used = new Set(photoIdsIn(config));
          void deletePhotos(saved.photoIds.filter((id) => !used.has(id)));
          deleteDraft().catch(() => undefined);
          photoIds.current = new Set();
        }
      }
      ready.current = true;
      setStatus('saved');
    } catch (err) {
      if (session.current !== current) return;
      console.warn('No se pudo leer el borrador:', err);
      setStatus('unavailable');
    }
  }, [readOnly]);

  useEffect(() => {
    if (!active) return;
    load();
    return () => {
      session.current++;
      window.clearTimeout(timer.current);
      ready.current = false;
      unsaved.current = false;
      latest.current = null;
      history.current = [];
      photoIds.current = new Set();
      setDraft(null);
      setUndoCount(0);
    };
  }, [active, load]);

  /** Saves what is pending. Resolves to false when it could not be saved. */
  const save = useCallback((): Promise<boolean> => {
    window.clearTimeout(timer.current);
    if (running.current) return running.current;
    if (!unsaved.current || !latest.current) return Promise.resolve(true);
    setStatus('saving');
    const current = session.current;
    running.current = (async () => {
      try {
        while (unsaved.current && latest.current) {
          unsaved.current = false;
          const snapshot = latest.current;
          const stored = await withTimeout(storePhotos(snapshot));
          if (session.current !== current) return false;
          if (stored !== snapshot && latest.current === snapshot) {
            latest.current = stored;
            setDraft(stored);
          }
          photoIdsIn(stored).forEach((id) => photoIds.current.add(id));
          await withTimeout(saveDraft(stored, [...photoIds.current]));
        }
        setStatus('saved');
        return true;
      } catch (err) {
        console.warn('No se pudo guardar el borrador:', err);
        if (session.current === current) {
          unsaved.current = true;
          setStatus('failed');
        }
        return false;
      } finally {
        running.current = null;
      }
    })();
    return running.current;
  }, []);

  const apply = useCallback(
    (config: AppCustomizationState) => {
      latest.current = config;
      unsaved.current = true;
      setDraft(config);
      setUndoCount(history.current.length);
      setStatus('saving');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(save, SAVE_DELAY);
    },
    [save]
  );

  const edit = useCallback(
    (change: ConfigChange) => {
      if (!ready.current || readOnly) return;
      const before = latest.current ?? publishedRef.current;
      const after = { ...before, ...change(before) };
      if (sameConfig(before, after)) return;
      history.current = [...history.current, before].slice(-MAX_UNDO);
      apply(after);
    },
    [apply, readOnly]
  );

  const undo = useCallback(() => {
    const previous = history.current.pop();
    if (previous) apply(previous);
  }, [apply]);

  /** Resolves to the reasons why it was not published, or to an empty list. */
  const publish = useCallback(async (): Promise<string[]> => {
    if (!(await save())) return ['No se pudo guardar el borrador. Revisa tu conexión, o sal y vuelve a entrar.'];
    const config = latest.current;
    if (!config) return [];
    const problems = findProblems(config);
    if (problems.length > 0) return problems;

    const before = publishedRef.current;
    try {
      await withTimeout(publishStoreConfig(config));
    } catch (err) {
      console.warn('No se pudo publicar:', err);
      const code = (err as { code?: string }).code;
      if (code === 'permission-denied') return ['Tu cuenta no tiene permiso para publicar, o algún dato supera el límite permitido.'];
      if (code === 'invalid-argument') return ['La página ocupa demasiado. Quita algunas secciones o productos que no uses.'];
      return ['No hubo respuesta del servidor. Revisa tu conexión e inténtalo de nuevo.'];
    }

    // Photos in the undo history stay: the owner may still go back to them
    const used = new Set([config, latest.current ?? config, ...history.current].flatMap(photoIdsIn));
    photoIdsIn(before).forEach((id) => photoIds.current.add(id));
    const unused = [...photoIds.current].filter((id) => !used.has(id));
    void deletePhotos(unused);
    unused.forEach((id) => photoIds.current.delete(id));
    if (latest.current === config) {
      const inPage = new Set(photoIdsIn(config));
      const leftovers = [...photoIds.current].some((id) => !inPage.has(id));
      (leftovers ? saveDraft(config, [...photoIds.current]) : deleteDraft()).catch(() => undefined);
    }
    return [];
  }, [save]);

  /** Goes back to what customers see. Resolves to false when it was not possible. */
  const discard = useCallback(async (): Promise<boolean> => {
    window.clearTimeout(timer.current);
    unsaved.current = false;
    await running.current;
    try {
      await withTimeout(deleteDraft());
    } catch {
      unsaved.current = true;
      setStatus('failed');
      return false;
    }
    const used = new Set(photoIdsIn(publishedRef.current));
    void deletePhotos([...photoIds.current].filter((id) => !used.has(id)));
    photoIds.current = new Set();
    history.current = [];
    latest.current = null;
    setUndoCount(0);
    setDraft(null);
    setStatus('saved');
    return true;
  }, []);

  const addPhoto = useCallback(async (file: Blob, maxSide?: number): Promise<string> => {
    const ref = await withTimeout(uploadPhoto(file, maxSide));
    photoIdsIn(ref).forEach((id) => photoIds.current.add(id));
    return ref;
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (!ready.current) return;
      // Keeps what is being typed right now
      (document.activeElement as HTMLElement | null)?.blur();
      if (unsaved.current || running.current) e.preventDefault();
    };
    const retry = () => void save();
    window.addEventListener('beforeunload', warn);
    window.addEventListener('online', retry);
    return () => {
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('online', retry);
    };
  }, [save]);

  const hasChanges = useMemo(() => draft !== null && !sameConfig(draft, published), [draft, published]);

  return { draft, status, hasChanges, canUndo: undoCount > 0, load, save, edit, undo, publish, discard, addPhoto };
}
