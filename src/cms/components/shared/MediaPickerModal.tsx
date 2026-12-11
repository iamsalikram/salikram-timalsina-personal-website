import React, { useMemo, useState } from 'react';
import { Check, FileText, Image as ImageIcon, Search, Upload, X } from 'lucide-react';
import { SafeImage } from '../../../components/ImageWithFallback/SafeImage';
import { useCms } from '../../CmsContext';
import type { CmsMediaItem } from '../../types';
import { formatBytes } from '../../utils/sanitize';

interface MediaPickerModalProps {
  open: boolean;
  acceptKind?: 'image' | 'document' | 'all';
  title?: string;
  onSelect: (item: CmsMediaItem) => void;
  onClose: () => void;
}

export function MediaPickerModal({
  open,
  acceptKind = 'image',
  title = 'Select from Media Library',
  onSelect,
  onClose,
}: MediaPickerModalProps) {
  const { draftBundle, uploadMedia } = useCms();
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const folders = useMemo(() => {
    const set = new Set<string>(['All']);
    draftBundle.media.forEach((m) => set.add(m.folder));
    return Array.from(set);
  }, [draftBundle.media]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return draftBundle.media.filter((item) => {
      const kindMatch = acceptKind === 'all' || item.kind === acceptKind;
      const folderMatch = folder === 'All' || item.folder === folder;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q);
      return kindMatch && folderMatch && qMatch;
    });
  }, [draftBundle.media, acceptKind, folder, query]);

  if (!open) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const uploaded = await uploadMedia(file, {
        folder: file.type.startsWith('image/') ? 'Uploads' : 'Documents',
      });
      onSelect(uploaded);
      onClose();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#071A3A] dark:text-white">{title}</h3>
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">
              Pick an existing asset or upload a new file directly to browser storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="w-9 h-9 rounded-lg bg-[#F1F7FF] dark:bg-[#122952] text-[#071A3A] dark:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E6EFFC] dark:border-[#193360] flex flex-wrap items-center justify-between gap-3 bg-[#F8FBFF] dark:bg-[#07152E]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search media..."
                className="h-9 pl-3 pr-8 rounded-lg bg-white dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs sm:text-sm text-[#071A3A] dark:text-white focus:outline-none focus:border-[#0878F9]"
              />
              <Search className="w-3.5 h-3.5 text-[#6B7E9D] absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              aria-label="Filter media folder"
              className="h-9 px-3 rounded-lg bg-white dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs sm:text-sm text-[#071A3A] dark:text-white focus:outline-none focus:border-[#0878F9]"
            >
              {folders.map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload New File'}</span>
            <input
              type="file"
              accept={
                acceptKind === 'image'
                  ? 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif'
                  : '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,image/*'
              }
              disabled={uploading}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError && (
          <div className="mx-4 mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            {uploadError}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#516382] dark:text-[#96AED6]">
              No matching media files found. Upload one above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group text-left rounded-xl border border-[#DCE8FB] dark:border-[#1B3562] bg-white dark:bg-[#0D2145] hover:border-[#0878F9] overflow-hidden transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
                >
                  <div className="aspect-[16/10] bg-[#EAF2FE] dark:bg-[#10264D] relative overflow-hidden">
                    {item.kind === 'image' ? (
                      <SafeImage
                        src={item.url}
                        alt={item.alt || item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#0878F9] gap-1">
                        <FileText className="w-7 h-7" />
                        <span className="text-[10px] font-bold uppercase">
                          {item.fileName.split('.').pop()}
                        </span>
                      </div>
                    )}
                    <span className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 w-6 h-6 rounded-full bg-[#0878F9] text-white flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold text-[#071A3A] dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#516382] dark:text-[#96AED6] flex items-center justify-between gap-1 mt-0.5 tabular-nums">
                      <span className="inline-flex items-center gap-1 truncate">
                        {item.kind === 'image' ? (
                          <ImageIcon className="w-3 h-3 shrink-0" />
                        ) : (
                          <FileText className="w-3 h-3 shrink-0" />
                        )}
                        <span>{item.folder}</span>
                      </span>
                      <span>{formatBytes(item.size)}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
