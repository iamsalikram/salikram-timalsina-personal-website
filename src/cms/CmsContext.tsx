import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialCmsBundle } from './seed/initialBundle';
import {
  getActiveAdminSession,
  loginAdminLocal,
  logoutAdminLocal,
} from './storage/localAuth';
import { indexedDbCmsRepository, type CmsBackupPayload } from './storage/repository';
import type { AdminSession, CmsMediaItem, CmsSiteBundle } from './types';
import { generateId } from './utils/sanitize';

interface CmsContextValue {
  loaded: boolean;
  draftBundle: CmsSiteBundle;
  publishedBundle: CmsSiteBundle;
  publicBundle: CmsSiteBundle;
  isPreviewMode: boolean;
  setPreviewMode: (val: boolean) => void;
  hasUnpublishedChanges: boolean;
  saving: boolean;
  storageError: string | null;
  clearStorageError: () => void;
  adminSession: AdminSession | null;
  login: (
    identifier: string,
    password: string,
    rememberMe: boolean
  ) => { ok: true; session: AdminSession } | { ok: false; error: string };
  logout: () => void;
  updateDraft: (
    updater: (prev: CmsSiteBundle) => CmsSiteBundle,
    activity?: { action: string; module: string; detail: string }
  ) => Promise<void>;
  publishDraft: (activityDetail?: string) => Promise<void>;
  discardDraftChanges: () => Promise<void>;
  uploadMedia: (
    file: File,
    options?: { folder?: string; alt?: string; description?: string; customName?: string; existingId?: string }
  ) => Promise<CmsMediaItem>;
  deleteMedia: (mediaId: string) => Promise<void>;
  exportBackupJson: () => Promise<CmsBackupPayload>;
  importBackupJson: (payload: CmsBackupPayload) => Promise<void>;
  resetCmsToDefaults: () => Promise<void>;
  getStorageUsage: () => Promise<{ usedBytes: number; quotaBytes: number } | null>;
}

const initialSeed = createInitialCmsBundle();
const CmsContext = createContext<CmsContextValue | null>(null);

const PREVIEW_SESSION_KEY = 'salikram_cms_preview_mode';

function applyAppearanceToDom(bundle: CmsSiteBundle) {
  if (typeof document === 'undefined') return;
  const { colors, typography } = bundle.appearance;
  const root = document.documentElement;
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-navy', colors.secondary);
  root.style.setProperty('--color-footer', colors.footerBg);
  root.style.setProperty('--color-gold', colors.accent);
  root.style.setProperty('--cms-body-font', typography.bodyFont);
  root.style.setProperty('--cms-heading-font', typography.headingFont);
  root.style.setProperty('--cms-base-font-size', typography.baseFontSize);
  root.style.setProperty('--cms-line-height', typography.lineHeight);
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [draftBundle, setDraftBundle] = useState<CmsSiteBundle>(initialSeed);
  const [publishedBundle, setPublishedBundle] = useState<CmsSiteBundle>(initialSeed);
  const [saving, setSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() =>
    getActiveAdminSession()
  );
  const [isPreviewMode, setIsPreviewModeState] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('preview') === 'draft') return true;
        return sessionStorage.getItem(PREVIEW_SESSION_KEY) === 'true';
      }
    } catch {
      // ignore
    }
    return false;
  });

  useEffect(() => {
    let active = true;
    indexedDbCmsRepository
      .loadBundles()
      .then(({ draft, published }) => {
        if (!active) return;
        setDraftBundle(draft);
        setPublishedBundle(published);
        setLoaded(true);
      })
      .catch((err) => {
        if (!active) return;
        setStorageError(
          err instanceof Error
            ? err.message
            : 'Unable to initialize browser IndexedDB storage. Using in-memory defaults.'
        );
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const setPreviewMode = useCallback((val: boolean) => {
    setIsPreviewModeState(val);
    try {
      if (val) {
        sessionStorage.setItem(PREVIEW_SESSION_KEY, 'true');
      } else {
        sessionStorage.removeItem(PREVIEW_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const publicBundle = isPreviewMode ? draftBundle : publishedBundle;

  useEffect(() => {
    applyAppearanceToDom(publicBundle);
    if (typeof document !== 'undefined' && !window.location.pathname.startsWith('/admin')) {
      document.title = publicBundle.seoSettings.siteTitle;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute('content', publicBundle.seoSettings.siteDescription);
      }
    }
  }, [publicBundle]);

  // Apply custom favicon if configured
  useEffect(() => {
    const fav = publicBundle.appearance.branding.favicon;
    if (!fav) return;
    let cancelled = false;
    indexedDbCmsRepository.resolveMediaBlobUrl(fav).then((resolved) => {
      if (cancelled || !resolved) return;
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = resolved;
    });
    return () => {
      cancelled = true;
    };
  }, [publicBundle.appearance.branding.favicon]);

  const hasUnpublishedChanges = useMemo(() => {
    return draftBundle.lastSavedAt !== publishedBundle.lastPublishedAt;
  }, [draftBundle.lastSavedAt, publishedBundle.lastPublishedAt]);

  const login = useCallback((identifier: string, password: string, rememberMe: boolean) => {
    const res = loginAdminLocal(identifier, password, rememberMe);
    if (res.ok) {
      setAdminSession(res.session);
    }
    return res;
  }, []);

  const logout = useCallback(() => {
    logoutAdminLocal();
    setAdminSession(null);
    setPreviewMode(false);
  }, [setPreviewMode]);

  const updateDraft = useCallback(
    async (
      updater: (prev: CmsSiteBundle) => CmsSiteBundle,
      activity?: { action: string; module: string; detail: string }
    ) => {
      setSaving(true);
      setStorageError(null);
      let nextBundle: CmsSiteBundle | null = null;
      setDraftBundle((prev) => {
        const computed = updater(prev);
        const now = new Date().toISOString();
        const logs = activity
          ? [
              {
                id: generateId('act'),
                action: activity.action,
                module: activity.module,
                detail: activity.detail,
                timestamp: now,
              },
              ...computed.activityLog,
            ].slice(0, 40)
          : computed.activityLog;

        nextBundle = {
          ...computed,
          lastSavedAt: now,
          activityLog: logs,
        };
        return nextBundle;
      });

      try {
        if (nextBundle) {
          await indexedDbCmsRepository.saveDraft(nextBundle);
        }
      } catch (err) {
        setStorageError(
          err instanceof Error ? err.message : 'Failed to save draft changes to IndexedDB.'
        );
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const publishDraft = useCallback(
    async (activityDetail?: string) => {
      setSaving(true);
      setStorageError(null);
      try {
        const now = new Date().toISOString();
        const toPublish: CmsSiteBundle = {
          ...draftBundle,
          lastSavedAt: now,
          lastPublishedAt: now,
          activityLog: [
            {
              id: generateId('act'),
              action: 'Published changes to public website',
              module: 'Publishing',
              detail: activityDetail || 'All draft updates pushed live.',
              timestamp: now,
            },
            ...draftBundle.activityLog,
          ].slice(0, 40),
        };
        const saved = await indexedDbCmsRepository.publishBundle(toPublish);
        setDraftBundle(saved);
        setPublishedBundle(saved);
      } catch (err) {
        setStorageError(err instanceof Error ? err.message : 'Failed to publish changes.');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [draftBundle]
  );

  const discardDraftChanges = useCallback(async () => {
    setSaving(true);
    try {
      await indexedDbCmsRepository.saveDraft(publishedBundle);
      setDraftBundle(publishedBundle);
    } finally {
      setSaving(false);
    }
  }, [publishedBundle]);

  const uploadMedia = useCallback(
    async (
      file: File,
      options?: { folder?: string; alt?: string; description?: string; customName?: string; existingId?: string }
    ) => {
      setSaving(true);
      setStorageError(null);
      try {
        const mediaItem = await indexedDbCmsRepository.uploadMediaFile(file, options);
        await updateDraft(
          (prev) => {
            const exists = prev.media.some((m) => m.id === mediaItem.id);
            const media = exists
              ? prev.media.map((m) => (m.id === mediaItem.id ? mediaItem : m))
              : [mediaItem, ...prev.media];
            return { ...prev, media };
          },
          {
            action: options?.existingId ? 'Replaced media file' : 'Uploaded media file',
            module: 'Media Library',
            detail: `${mediaItem.fileName} (${mediaItem.folder})`,
          }
        );
        return mediaItem;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Media upload failed.';
        setStorageError(msg);
        throw new Error(msg);
      } finally {
        setSaving(false);
      }
    },
    [updateDraft]
  );

  const deleteMedia = useCallback(
    async (mediaId: string) => {
      const target = draftBundle.media.find((m) => m.id === mediaId);
      if (target?.isUploadedBlob) {
        await indexedDbCmsRepository.deleteMediaBlob(mediaId);
      }
      await updateDraft(
        (prev) => ({
          ...prev,
          media: prev.media.filter((m) => m.id !== mediaId),
        }),
        {
          action: 'Deleted media item',
          module: 'Media Library',
          detail: target?.name || mediaId,
        }
      );
    },
    [draftBundle.media, updateDraft]
  );

  const exportBackupJson = useCallback(async () => {
    return indexedDbCmsRepository.exportBackup(draftBundle, publishedBundle);
  }, [draftBundle, publishedBundle]);

  const importBackupJson = useCallback(async (payload: CmsBackupPayload) => {
    setSaving(true);
    setStorageError(null);
    try {
      const restored = await indexedDbCmsRepository.importBackup(payload);
      setDraftBundle(restored.draft);
      setPublishedBundle(restored.published);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Backup import failed.';
      setStorageError(msg);
      throw new Error(msg);
    } finally {
      setSaving(false);
    }
  }, []);

  const resetCmsToDefaults = useCallback(async () => {
    setSaving(true);
    setStorageError(null);
    try {
      const fresh = await indexedDbCmsRepository.resetAll();
      setDraftBundle(fresh.draft);
      setPublishedBundle(fresh.published);
    } finally {
      setSaving(false);
    }
  }, []);

  const getStorageUsage = useCallback(() => indexedDbCmsRepository.getStorageInfo(), []);

  return (
    <CmsContext.Provider
      value={{
        loaded,
        draftBundle,
        publishedBundle,
        publicBundle,
        isPreviewMode,
        setPreviewMode,
        hasUnpublishedChanges,
        saving,
        storageError,
        clearStorageError: () => setStorageError(null),
        adminSession,
        login,
        logout,
        updateDraft,
        publishDraft,
        discardDraftChanges,
        uploadMedia,
        deleteMedia,
        exportBackupJson,
        importBackupJson,
        resetCmsToDefaults,
        getStorageUsage,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}

/**
 * Resolves `idb://...` media URLs to live Object URLs while passing normal `/images/...` and `https://...` URLs straight through.
 */
export function useResolvedMediaUrl(src: string | undefined): string {
  const [resolved, setResolved] = useState<string>(() =>
    src && !src.startsWith('idb://') ? src : ''
  );

  useEffect(() => {
    if (!src) {
      setResolved('');
      return;
    }
    if (!src.startsWith('idb://')) {
      setResolved(src);
      return;
    }
    let cancelled = false;
    indexedDbCmsRepository
      .resolveMediaBlobUrl(src)
      .then((url) => {
        if (!cancelled) setResolved(url);
      })
      .catch(() => {
        if (!cancelled) setResolved('');
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return resolved;
}
