import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { useCms } from '../CmsContext';
import type { CmsMediaItem } from '../types';
import { findMediaUsage } from '../utils/mediaUsage';
import { formatBytes } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';

interface MediaLibraryManagerProps {
  searchQuery: string;
}

export function MediaLibraryManager({ searchQuery }: MediaLibraryManagerProps) {
  const { draftBundle, updateDraft, uploadMedia, deleteMedia } = useCms();
  const [localQuery, setLocalQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'image' | 'document'>('all');
  const [folderFilter, setFolderFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'name' | 'size'>('newest');
  const [editing, setEditing] = useState<CmsMediaItem | null>(null);
  const [previewItem, setPreviewItem] = useState<CmsMediaItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsMediaItem | null>(null);
  const [uploading, setUploading] = useState(false);

  const folders = useMemo(() => {
    const set = new Set<string>(['All', 'Hero', 'About', 'Articles', 'Videos', 'Gallery', 'Documents', 'Uploads']);
    draftBundle.media.forEach((m) => set.add(m.folder));
    return Array.from(set);
  }, [draftBundle.media]);

  const items = useMemo(() => {
    const q = (localQuery || searchQuery).trim().toLowerCase();
    const list = draftBundle.media.filter((item) => {
      const matchKind = kindFilter === 'all' || item.kind === kindFilter;
      const matchFolder = folderFilter === 'All' || item.folder === folderFilter;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q);
      return matchKind && matchFolder && matchQ;
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return b.size - a.size;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [draftBundle.media, localQuery, searchQuery, kindFilter, folderFilter, sortBy]);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const defaultFolder =
          folderFilter !== 'All'
            ? folderFilter
            : file.type.startsWith('image/')
            ? 'Uploads'
            : 'Documents';
        await uploadMedia(file, { folder: defaultFolder });
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplaceFile = async (target: CmsMediaItem, file: File) => {
    setUploading(true);
    try {
      const updated = await uploadMedia(file, {
        folder: target.folder,
        alt: target.alt,
        description: target.description,
        customName: target.name,
        existingId: target.id,
      });
      setEditing(updated);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMeta = async (item: CmsMediaItem) => {
    await updateDraft(
      (prev) => ({
        ...prev,
        media: prev.media.map((m) =>
          m.id === item.id ? { ...item, updatedAt: new Date().toISOString() } : m
        ),
      }),
      { action: 'Updated media metadata', module: 'Media Library', detail: item.name }
    );
    setEditing(null);
  };

  const deleteUsageRefs = useMemo(() => {
    if (!deleteTarget) return [];
    return findMediaUsage(draftBundle, deleteTarget.url).map(
      (ref) => `${ref.module}: ${ref.label}`
    );
  }, [draftBundle, deleteTarget]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="search"
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Search media files..."
                className="h-9 pl-3 pr-8 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              />
              <Search className="w-3.5 h-3.5 text-[#6B7E9D] absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | 'image' | 'document')}
              aria-label="Filter media type"
              className="h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
            >
              <option value="all">All Types ({draftBundle.media.length})</option>
              <option value="image">Images</option>
              <option value="document">Documents</option>
            </select>

            <select
              value={folderFilter}
              onChange={(e) => setFolderFilter(e.target.value)}
              aria-label="Filter media folder"
              className="h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
            >
              {folders.map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'name' | 'size')}
              aria-label="Sort media"
              className="h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
            >
              <option value="newest">Sort: Newest</option>
              <option value="name">Sort: Name</option>
              <option value="size">Sort: Size</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Files'}</span>
            <input
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              disabled={uploading}
              onChange={handleMultiUpload}
              className="sr-only"
            />
          </label>
        </div>

        <p className="text-[11px] text-[#516382] dark:text-[#96AED6]">
          Images larger than 2200px are automatically optimized before storing in browser IndexedDB. Deletion checks active references across pages, articles, and branding first.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#EAF2FE] dark:bg-[#10264D] relative">
              {item.kind === 'image' ? (
                <SafeImage
                  src={item.url}
                  alt={item.alt || item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#0878F9] gap-1">
                  <FileText className="w-8 h-8" />
                  <span className="text-[11px] font-bold uppercase">
                    {item.fileName.split('.').pop()}
                  </span>
                </div>
              )}
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-semibold">
                {item.folder}
              </span>
              {item.isUploadedBlob && (
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#0878F9] text-white text-[10px] font-semibold">
                  Uploaded
                </span>
              )}
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#071A3A] dark:text-white truncate">
                  {item.name}
                </h4>
                <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                  {item.fileName} · {item.size > 0 ? formatBytes(item.size) : 'Static Asset'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F1F7FF] dark:bg-[#0D2145] text-[11px] font-semibold cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>Inspect</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...item })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0878F9] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.name}`}
                    className="w-7 h-7 rounded border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Metadata Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">Edit Media Asset</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Display Name</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Folder</label>
                  <select
                    value={editing.folder}
                    onChange={(e) => setEditing({ ...editing, folder: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    {folders
                      .filter((f) => f !== 'All')
                      .map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Replace File</label>
                  <label className="h-9 px-3 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer hover:border-[#0878F9]">
                    <Upload className="w-3.5 h-3.5 text-[#0878F9]" />
                    <span>{uploading ? 'Replacing...' : 'Choose New File'}</span>
                    <input
                      type="file"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleReplaceFile(editing, f);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Alt Text</label>
                <input
                  type="text"
                  value={editing.alt}
                  onChange={(e) => setEditing({ ...editing, alt: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description / Usage Notes</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveMeta(editing)}
                className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#00132F]/80 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <div className="flex items-center gap-2">
                {previewItem.kind === 'image' ? (
                  <ImageIcon className="w-4 h-4 text-[#0878F9]" />
                ) : (
                  <FileText className="w-4 h-4 text-[#0878F9]" />
                )}
                <h3 className="text-sm font-bold truncate">{previewItem.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {previewItem.kind === 'image' && (
                <div className="rounded-xl overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D] max-h-72 flex items-center justify-center">
                  <SafeImage
                    src={previewItem.url}
                    alt={previewItem.alt || previewItem.name}
                    className="max-h-72 w-auto object-contain"
                  />
                </div>
              )}
              <div className="text-xs space-y-1 text-[#516382] dark:text-[#96AED6]">
                <p>
                  <strong className="text-[#071A3A] dark:text-white">Reference URL:</strong>{' '}
                  <span className="font-mono">{previewItem.url}</span>
                </p>
                <p>
                  <strong className="text-[#071A3A] dark:text-white">Alt Text:</strong>{' '}
                  {previewItem.alt || 'None'}
                </p>
                <p>
                  <strong className="text-[#071A3A] dark:text-white">Active Usages:</strong>{' '}
                  {findMediaUsage(draftBundle, previewItem.url).length} reference(s)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={
          deleteUsageRefs.length > 0
            ? `"${deleteTarget?.name}" is currently referenced in the following locations. Deleting it may leave broken images or links until replaced.`
            : `Delete "${deleteTarget?.name}" permanently from the Media Library?`
        }
        details={deleteUsageRefs}
        confirmLabel="Delete Media"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteMedia(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
