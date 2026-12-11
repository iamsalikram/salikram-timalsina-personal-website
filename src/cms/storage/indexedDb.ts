const DB_NAME = 'salikram_cms_db';
const DB_VERSION = 1;
const STORE_STATE = 'cmsState';
const STORE_BLOBS = 'mediaBlobs';

export interface StoredMediaBlob {
  id: string;
  blob: Blob;
  mimeType: string;
  fileName: string;
  size: number;
  updatedAt: string;
}

function openCmsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_STATE)) {
        db.createObjectStore(STORE_STATE);
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function idbGetState<T>(key: 'draft' | 'published'): Promise<T | null> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STATE, 'readonly');
    const store = tx.objectStore(STORE_STATE);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error || new Error('Failed to read CMS state from IndexedDB.'));
  });
}

export async function idbSetState<T>(key: 'draft' | 'published', value: T): Promise<void> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STATE, 'readwrite');
    const store = tx.objectStore(STORE_STATE);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save CMS state to IndexedDB.'));
  });
}

export async function idbPutMediaBlob(record: StoredMediaBlob): Promise<void> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    const store = tx.objectStore(STORE_BLOBS);
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to store media file in IndexedDB.'));
  });
}

export async function idbGetMediaBlob(id: string): Promise<StoredMediaBlob | null> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const store = tx.objectStore(STORE_BLOBS);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as StoredMediaBlob) ?? null);
    req.onerror = () => reject(req.error || new Error('Failed to read media file from IndexedDB.'));
  });
}

export async function idbGetAllMediaBlobs(): Promise<StoredMediaBlob[]> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const store = tx.objectStore(STORE_BLOBS);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as StoredMediaBlob[]) || []);
    req.onerror = () => reject(req.error || new Error('Failed to list media blobs.'));
  });
}

export async function idbDeleteMediaBlob(id: string): Promise<void> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    const store = tx.objectStore(STORE_BLOBS);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete media file.'));
  });
}

export async function idbClearAll(): Promise<void> {
  const db = await openCmsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_STATE, STORE_BLOBS], 'readwrite');
    tx.objectStore(STORE_STATE).clear();
    tx.objectStore(STORE_BLOBS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to clear IndexedDB.'));
  });
}

export async function estimateStorageUsage(): Promise<{ usedBytes: number; quotaBytes: number } | null> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usedBytes: est.usage ?? 0,
        quotaBytes: est.quota ?? 0,
      };
    }
  } catch {
    // ignore if unsupported
  }
  return null;
}

/**
 * Optimizes large raster images (JPEG/PNG/WebP) without visibly degrading quality.
 * Resizes images wider/taller than maxDim (2200px) and re-encodes at quality 0.88.
 * Leaves SVG and small images untouched.
 */
export async function optimizeImageFile(file: File, maxDim = 2200): Promise<Blob> {
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    file.size < 180 * 1024
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const needsResize = width > maxDim || height > maxDim;

    if (!needsResize && file.size < 900 * 1024) {
      bitmap.close();
      return file;
    }

    const scale = needsResize ? Math.min(maxDim / width, maxDim / height) : 1;
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/webp';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), outputType, 0.88)
    );

    if (blob && blob.size < file.size) {
      return blob;
    }
    return file;
  } catch {
    return file;
  }
}
