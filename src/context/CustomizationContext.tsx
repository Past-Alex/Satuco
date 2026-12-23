import React, { createContext, useContext, useEffect, useState } from 'react';
import { signInAdmin, signOutAdmin, subscribeToStoreConfig, watchAdminSession } from '../lib/firebase';
import { embedPhotos } from '../lib/photos';
import { AppCustomizationState, INITIAL_STATE, mergeConfig } from '../data/defaultConfig';
import { isReadableBrand } from '../utils/config';
import { ConfigChange, DraftStatus, useDraft } from './useDraft';

export * from '../data/defaultConfig';

const STORAGE_KEY = 'satuco_customization_v1';

/** The page inside the "Celular" preview: shows the draft, changes nothing. */
export const IS_MOBILE_PREVIEW =
  typeof window !== 'undefined' && window.self !== window.top && new URLSearchParams(window.location.search).has('vista-celular');

interface CustomizationContextType {
  /** What the page shows: the draft for the admin, the published version for everyone else */
  state: AppCustomizationState;
  isAdmin: boolean;
  /** The admin is seeing the page with its editing controls */
  editing: boolean;
  preview: boolean;
  setPreview: (preview: boolean) => void;
  /** Resolves to null on success, or to the error message to show. */
  loginAdmin: (email: string, password: string) => Promise<string | null>;
  /** Resolves to false when there are changes that could not be saved. */
  logoutAdmin: () => Promise<boolean>;
  draftStatus: DraftStatus;
  hasChanges: boolean;
  canUndo: boolean;
  /** Changes the draft; the function receives its latest version. */
  edit: (change: ConfigChange) => void;
  undo: () => void;
  saveDraftNow: () => Promise<boolean>;
  reloadDraft: () => void;
  publish: () => Promise<string[]>;
  discardDraft: () => Promise<boolean>;
  /** Saves a photo and resolves to the reference to keep in the configuration. */
  addPhoto: (file: Blob, maxSide?: number) => Promise<string>;
  exportBackup: () => Promise<string>;
  /** Puts a backup in the draft. Returns false when the text is not a backup of this site. */
  importBackup: (text: string) => boolean;
}

const CustomizationContext = createContext<CustomizationContextType | undefined>(undefined);

// On a first visit, give the published photos a chance to replace the samples.
export const DefaultPhotosReady = createContext(true);

function readStoredConfig(): AppCustomizationState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.ecuadorV1 && saved?.artisanalRedesignV5) return mergeConfig(INITIAL_STATE, saved);
  } catch (err) {
    console.error('Error loading customized state:', err);
  }
  return INITIAL_STATE;
}

export const CustomizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [published, setPublished] = useState<AppCustomizationState>(readStoredConfig);
  const [synced, setSynced] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [preview, setPreview] = useState(IS_MOBILE_PREVIEW);
  const [allowDefaults, setAllowDefaults] = useState(published !== INITIAL_STATE);
  useEffect(() => {
    if (synced || allowDefaults) return;
    const timer = window.setTimeout(() => setAllowDefaults(true), 800);
    return () => window.clearTimeout(timer);
  }, [synced, allowDefaults]);
  const draft = useDraft(published, isAdmin && synced, IS_MOBILE_PREVIEW);
  const state = (isAdmin && draft.draft) || published;

  useEffect(() => watchAdminSession(setIsAdmin), []);

  // Real-time copy of what customers see (`satuco_config/main`)
  useEffect(
    () =>
      subscribeToStoreConfig(
        (remote) => setPublished((prev) => mergeConfig(prev, remote)),
        () => setSynced(true)
      ),
    []
  );

  // Kept in the browser to show the store at once on the next visit. Never the draft.
  useEffect(() => {
    if (!synced) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...published, ecuadorV1: true, artisanalRedesignV5: true }));
    } catch {
      // Without space the store simply loads from the server
    }
  }, [published, synced]);

  const brandColor = state.theme.brandColor;
  useEffect(() => {
    const { style } = document.documentElement;
    if (brandColor && isReadableBrand(brandColor)) style.setProperty('--color-brand', brandColor);
    else style.removeProperty('--color-brand');
  }, [brandColor]);

  const loginAdmin = async (email: string, password: string) => {
    const error = await signInAdmin(email, password);
    if (!error) {
      setPreview(false);
      setIsAdmin(true);
    }
    return error;
  };

  const logoutAdmin = async () => {
    if (!(await draft.save())) return false;
    setIsAdmin(false);
    signOutAdmin().catch((err) => console.error('Failed to sign out', err));
    return true;
  };

  const importBackup = (text: string) => {
    try {
      const backup = JSON.parse(text);
      if (!Array.isArray(backup?.dishes) || !Array.isArray(backup?.sectionsOrder)) return false;
      const config = mergeConfig(INITIAL_STATE, backup);
      draft.edit(() => config);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <CustomizationContext.Provider
      value={{
        state,
        isAdmin,
        editing: isAdmin && !preview && (draft.status === 'saved' || draft.status === 'saving' || draft.status === 'failed'),
        preview,
        setPreview,
        loginAdmin,
        logoutAdmin,
        draftStatus: draft.status,
        hasChanges: draft.hasChanges,
        canUndo: draft.canUndo,
        edit: draft.edit,
        undo: draft.undo,
        saveDraftNow: draft.save,
        reloadDraft: draft.load,
        publish: draft.publish,
        discardDraft: draft.discard,
        addPhoto: draft.addPhoto,
        exportBackup: async () => JSON.stringify(await embedPhotos(state), null, 2),
        importBackup,
      }}
    >
      <DefaultPhotosReady.Provider value={synced || allowDefaults}>{children}</DefaultPhotosReady.Provider>
    </CustomizationContext.Provider>
  );
};

export const useCustomization = () => {
  const context = useContext(CustomizationContext);
  if (!context) {
    throw new Error('useCustomization must be used within a CustomizationProvider');
  }
  return context;
};
