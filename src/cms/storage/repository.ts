import { createInitialCmsBundle } from '../seed/initialBundle';
import type { CmsMediaItem, CmsSiteBundle } from '../types';
import { generateId } from '../utils/sanitize';
import {
  estimateStorageUsage,
  idbClearAll,
  idbDeleteMediaBlob,
  idbGetAllMediaBlobs,
  idbGetMediaBlob,
  idbGetState,
  idbPutMediaBlob,
  idbSetState,
  optimizeImageFile,
  type StoredMediaBlob,
} from './indexedDb';

const LOCAL_META_KEY = 'salikram_cms_meta_v1';

export interface CmsBackupPayload {
  exportedAt: string;
  version: number;
  draft: CmsSiteBundle;
  published: CmsSiteBundle;
  mediaBlobs: {
    id: string;
    fileName: string;
    mimeType: string;
    size: number;
    updatedAt: string;
    dataBase64: string;
  }[];
}

export interface CmsRepository {
  loadBundles(): Promise<{ draft: CmsSiteBundle; published: CmsSiteBundle }>;
  saveDraft(bundle: CmsSiteBundle): Promise<void>;
  publishBundle(bundle: CmsSiteBundle): Promise<CmsSiteBundle>;
  uploadMediaFile(
    file: File,
    options?: { folder?: string; alt?: string; description?: string; customName?: string; existingId?: string }
  ): Promise<CmsMediaItem>;
  deleteMediaBlob(id: string): Promise<void>;
  resolveMediaBlobUrl(url: string): Promise<string>;
  getStorageInfo(): Promise<{ usedBytes: number; quotaBytes: number } | null>;
  exportBackup(draft: CmsSiteBundle, published: CmsSiteBundle): Promise<CmsBackupPayload>;
  importBackup(payload: CmsBackupPayload): Promise<{ draft: CmsSiteBundle; published: CmsSiteBundle }>;
  resetAll(): Promise<{ draft: CmsSiteBundle; published: CmsSiteBundle }>;
}

const blobUrlCache = new Map<string, string>();

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to encode file for backup.'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
}

/**
 * Browser IndexedDB + LocalStorage repository implementation.
 * Modular interface allows swapping to a remote API / backend in a future stage.
 */
export const indexedDbCmsRepository: CmsRepository = {
  async loadBundles() {
    try {
      const [existingDraft, existingPublished] = await Promise.all([
        idbGetState<CmsSiteBundle>('draft'),
        idbGetState<CmsSiteBundle>('published'),
      ]);

      if (existingDraft && existingPublished) {
        return { draft: existingDraft, published: existingPublished };
      }

      const seed = createInitialCmsBundle();
      const draft = existingDraft || seed;
      const published = existingPublished || seed;

      await Promise.all([idbSetState('draft', draft), idbSetState('published', published)]);
      return { draft, published };
    } catch {
      const fallback = createInitialCmsBundle();
      return { draft: fallback, published: fallback };
    }
  },

  async saveDraft(bundle: CmsSiteBundle) {
    const updated: CmsSiteBundle = {
      ...bundle,
      lastSavedAt: new Date().toISOString(),
    };
    await idbSetState('draft', updated);
    try {
      localStorage.setItem(
        LOCAL_META_KEY,
        JSON.stringify({ lastSavedAt: updated.lastSavedAt, lastPublishedAt: updated.lastPublishedAt })
      );
    } catch {
      // ignore localStorage meta write error
    }
  },

  async publishBundle(bundle: CmsSiteBundle) {
    const now = new Date().toISOString();
    const published: CmsSiteBundle = {
      ...bundle,
      lastSavedAt: now,
      lastPublishedAt: now,
    };
    await Promise.all([idbSetState('draft', published), idbSetState('published', published)]);
    try {
      localStorage.setItem(
        LOCAL_META_KEY,
        JSON.stringify({ lastSavedAt: now, lastPublishedAt: now })
      );
    } catch {
      // ignore
    }
    return published;
  },

  async uploadMediaFile(file, options = {}) {
    const maxSingleFileBytes = 15 * 1024 * 1024; // 15 MB sensible browser IndexedDB guard
    if (file.size > maxSingleFileBytes) {
      throw new Error(
        `File "${file.name}" exceeds the 15 MB per-file browser storage limit. Compress it or use an external link.`
      );
    }

    const isImage = file.type.startsWith('image/');
    const processedBlob = isImage ? await optimizeImageFile(file) : file;
    const id = options.existingId || generateId('media');
    const now = new Date().toISOString();

    const record: StoredMediaBlob = {
      id,
      blob: processedBlob,
      mimeType: processedBlob.type || file.type || 'application/octet-stream',
      fileName: file.name,
      size: processedBlob.size,
      updatedAt: now,
    };

    try {
      await idbPutMediaBlob(record);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('quota')) {
        throw new Error(
          'Browser storage quota exceeded. Please delete unused media or export a backup to free space.'
        );
      }
      throw new Error(`Failed to save "${file.name}" to browser storage: ${msg}`);
    }

    // Update cached ObjectURL if replaced
    const prevObjUrl = blobUrlCache.get(id);
    if (prevObjUrl) {
      URL.revokeObjectURL(prevObjUrl);
    }
    blobUrlCache.set(id, URL.createObjectURL(processedBlob));

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
    return {
      id,
      name: options.customName || baseName || file.name,
      fileName: file.name,
      mimeType: record.mimeType,
      kind: isImage ? 'image' : 'document',
      size: record.size,
      folder: options.folder || (isImage ? 'Uploads' : 'Documents'),
      alt: options.alt || baseName || file.name,
      description: options.description || '',
      url: `idb://${id}`,
      isUploadedBlob: true,
      createdAt: now,
      updatedAt: now,
    };
  },

  async deleteMediaBlob(id: string) {
    const existingUrl = blobUrlCache.get(id);
    if (existingUrl) {
      URL.revokeObjectURL(existingUrl);
      blobUrlCache.delete(id);
    }
    await idbDeleteMediaBlob(id);
  },

  async resolveMediaBlobUrl(url: string) {
    if (!url.startsWith('idb://')) return url;
    const id = url.slice('idb://'.length);
    const cached = blobUrlCache.get(id);
    if (cached) return cached;

    const record = await idbGetMediaBlob(id);
    if (!record) return '';
    const objectUrl = URL.createObjectURL(record.blob);
    blobUrlCache.set(id, objectUrl);
    return objectUrl;
  },

  async getStorageInfo() {
    return estimateStorageUsage();
  },

  async exportBackup(draft: CmsSiteBundle, published: CmsSiteBundle) {
    const blobs = await idbGetAllMediaBlobs();
    const encodedBlobs = await Promise.all(
      blobs.map(async (b) => ({
        id: b.id,
        fileName: b.fileName,
        mimeType: b.mimeType,
        size: b.size,
        updatedAt: b.updatedAt,
        dataBase64: await blobToBase64(b.blob),
      }))
    );

    return {
      exportedAt: new Date().toISOString(),
      version: 1,
      draft,
      published,
      mediaBlobs: encodedBlobs,
    };
  },

  async importBackup(payload: CmsBackupPayload) {
    if (!payload || !payload.draft || !payload.published) {
      throw new Error('Invalid CMS backup file structure.');
    }

    await idbClearAll();
    blobUrlCache.forEach((url) => URL.revokeObjectURL(url));
    blobUrlCache.clear();

    if (Array.isArray(payload.mediaBlobs)) {
      for (const item of payload.mediaBlobs) {
        if (!item.id || !item.dataBase64) continue;
        const blob = base64ToBlob(item.dataBase64, item.mimeType);
        await idbPutMediaBlob({
          id: item.id,
          blob,
          mimeType: item.mimeType,
          fileName: item.fileName,
          size: item.size || blob.size,
          updatedAt: item.updatedAt || new Date().toISOString(),
        });
      }
    }

    await Promise.all([
      idbSetState('draft', payload.draft),
      idbSetState('published', payload.published),
    ]);

    return { draft: payload.draft, published: payload.published };
  },

  async resetAll() {
    await idbClearAll();
    blobUrlCache.forEach((url) => URL.revokeObjectURL(url));
    blobUrlCache.clear();
    const fresh = createInitialCmsBundle();
    await Promise.all([idbSetState('draft', fresh), idbSetState('published', fresh)]);
    return { draft: fresh, published: fresh };
  },
};
