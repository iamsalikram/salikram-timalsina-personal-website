import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCms } from '../CmsContext';
import { indexedDbCmsRepository } from '../storage/repository';
import type { CmsDocument, CmsDocumentFormat, PublishStatus } from '../types';
import { formatBytes, generateId } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

interface DocumentsManagerProps {
  searchQuery: string;
}

function detectFormatFromFileName(name: string): {
  format: CmsDocumentFormat;
  iconType: CmsDocument['iconType'];
} {
  const ext = name.split('.').pop()?.toUpperCase() || '';
  if (ext === 'PDF') return { format: 'PDF', iconType: 'pdf' };
  if (ext === 'DOC') return { format: 'DOC', iconType: 'doc' };
  if (ext === 'DOCX') return { format: 'DOCX', iconType: 'doc' };
  if (ext === 'XLS') return { format: 'XLS', iconType: 'sheet' };
  if (ext === 'XLSX') return { format: 'XLSX', iconType: 'sheet' };
  if (ext === 'PPT') return { format: 'PPT', iconType: 'slide' };
  if (ext === 'PPTX') return { format: 'PPTX', iconType: 'slide' };
  if (ext === 'TXT') return { format: 'TXT', iconType: 'text' };
  return { format: 'OTHER', iconType: 'doc' };
}

export function DocumentsManager({ searchQuery }: DocumentsManagerProps) {
  const { draftBundle, updateDraft, uploadMedia } = useCms();
  const [editing, setEditing] = useState<CmsDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsDocument | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{ doc: CmsDocument; blobUrl: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const documents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return draftBundle.documents.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.format.toLowerCase().includes(q)
    );
  }, [draftBundle.documents, searchQuery]);

  const handleUploadNewDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadMedia(file, { folder: 'Documents' });
      const detected = detectFormatFromFileName(file.name);
      const newDoc: CmsDocument = {
        id: generateId('doc'),
        title: media.name,
        description: `Uploaded ${detected.format} resource (${formatBytes(file.size)}).`,
        format: detected.format,
        iconType: detected.iconType,
        fileSize: formatBytes(file.size),
        category: 'Templates',
        downloadLabel: `Download ${detected.format}`,
        downloadUrl: media.url,
        mediaId: media.id,
        fileName: file.name,
        mimeType: file.type,
        previewSections: [`File Name: ${file.name}`, `Format: ${detected.format} · ${formatBytes(file.size)}`],
        downloadCount: 0,
        updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        status: 'published',
        availableForDirectDownload: true,
      };
      setEditing(newDoc);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplaceFile = async (doc: CmsDocument, file: File) => {
    setUploading(true);
    try {
      const media = await uploadMedia(file, {
        folder: 'Documents',
        existingId: doc.mediaId,
      });
      const detected = detectFormatFromFileName(file.name);
      setEditing({
        ...doc,
        format: detected.format,
        iconType: detected.iconType,
        fileSize: formatBytes(file.size),
        downloadUrl: media.url,
        mediaId: media.id,
        fileName: file.name,
        mimeType: file.type,
        availableForDirectDownload: true,
        updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (item: CmsDocument) => {
    const exists = draftBundle.documents.some((d) => d.id === item.id);
    const cleanSections = item.previewSections.map((s) => s.trim()).filter(Boolean);
    const prepared: CmsDocument = {
      ...item,
      title: item.title.trim() || 'Untitled Document',
      previewSections: cleanSections,
    };
    await updateDraft(
      (prev) => ({
        ...prev,
        documents: exists
          ? prev.documents.map((d) => (d.id === prepared.id ? prepared : d))
          : [prepared, ...prev.documents],
      }),
      {
        action: exists ? 'Updated document' : 'Added document',
        module: 'Documents',
        detail: `${prepared.title} (${prepared.format})`,
      }
    );
    setEditing(null);
  };

  const handlePreview = async (doc: CmsDocument) => {
    const resolved = await indexedDbCmsRepository.resolveMediaBlobUrl(doc.downloadUrl);
    setPreviewDoc({ doc, blobUrl: resolved });
  };

  const handleDownload = async (doc: CmsDocument) => {
    const resolved = await indexedDbCmsRepository.resolveMediaBlobUrl(doc.downloadUrl);
    if (resolved) {
      const link = document.createElement('a');
      link.href = resolved;
      link.download = doc.fileName || `${doc.title}.${doc.format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#071A3A] dark:text-white">
            Document Library ({documents.length})
          </p>
          <p className="text-[11px] text-[#516382] dark:text-[#96AED6]">
            Supports PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT stored in IndexedDB (up to 15 MB per file).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Document File'}</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              disabled={uploading}
              onChange={handleUploadNewDocument}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              setEditing({
                id: generateId('doc'),
                title: 'New Resource Guide',
                description: 'Describe what this resource provides.',
                format: 'PDF',
                iconType: 'pdf',
                fileSize: '1.0 MB',
                category: 'Guides',
                downloadLabel: 'Download PDF',
                downloadUrl: '',
                fileName: 'resource-guide.pdf',
                previewSections: ['Overview of contents...'],
                downloadCount: 0,
                updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                status: 'draft',
                availableForDirectDownload: false,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Entry</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FF] dark:bg-[#112A57] text-[#0878F9] dark:text-[#63AAFF] flex items-center justify-center shrink-0">
                {doc.iconType === 'sheet' ? (
                  <FileSpreadsheet className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase text-[#0878F9] dark:text-[#63AAFF]">
                    {doc.format} · {doc.fileSize}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                      doc.status === 'published'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {doc.status}
                  </span>
                  {doc.downloadUrl.startsWith('idb://') && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#EAF3FF] dark:bg-[#112A57] text-[#0878F9] dark:text-[#63AAFF]">
                      Uploaded Binary Stored
                    </span>
                  )}
                </div>
                <h4 className="text-sm sm:text-base font-bold text-[#071A3A] dark:text-white truncate">
                  {doc.title}
                </h4>
                <p className="text-xs text-[#516382] dark:text-[#96AED6] truncate">
                  {doc.category} · {doc.fileName} · Updated {doc.updatedAt}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handlePreview(doc)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F1F7FF] dark:bg-[#0D2145] text-xs font-semibold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              {doc.downloadUrl && (
                <button
                  type="button"
                  onClick={() => handleDownload(doc)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>File</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditing({ ...doc })}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(doc)}
                aria-label={`Delete ${doc.title}`}
                className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Document Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">Edit Document</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-[#122952] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Document Title *</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-[#071A3A] dark:text-white">
                    Attached File: {editing.fileName || 'None'}
                  </p>
                  <p className="text-[#516382] dark:text-[#96AED6]">
                    {editing.format} · {editing.fileSize}
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload / Replace File'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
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

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Format</label>
                  <select
                    value={editing.format}
                    onChange={(e) =>
                      setEditing({ ...editing, format: e.target.value as CmsDocumentFormat })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    {['PDF', 'DOC', 'DOCX', 'XLS', 'XLSX', 'PPT', 'PPTX', 'TXT', 'OTHER'].map(
                      (fmt) => (
                        <option key={fmt} value={fmt}>
                          {fmt}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Download Label</label>
                  <input
                    type="text"
                    value={editing.downloadLabel}
                    onChange={(e) => setEditing({ ...editing, downloadLabel: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as PublishStatus })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <ImageField
                label="Optional Document Thumbnail"
                value={editing.thumbnail || ''}
                folder="Documents"
                onChange={(url) => setEditing({ ...editing, thumbnail: url })}
              />

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Document Preview Sections / Summary Notes (one per line)
                </label>
                <textarea
                  rows={4}
                  value={editing.previewSections.join('\n')}
                  onChange={(e) =>
                    setEditing({ ...editing, previewSections: e.target.value.split('\n') })
                  }
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.availableForDirectDownload}
                  onChange={(e) =>
                    setEditing({ ...editing, availableForDirectDownload: e.target.checked })
                  }
                />
                <span>Enable Direct Download Button on Public Website</span>
              </label>
            </div>

            <div className="px-6 py-4 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSave(editing)}
                className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
              >
                Save Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#00132F]/80 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#071A3A] dark:text-white truncate">
                {previewDoc.doc.title} ({previewDoc.doc.format})
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {previewDoc.doc.format === 'PDF' && previewDoc.blobUrl ? (
                <iframe
                  src={previewDoc.blobUrl}
                  title={previewDoc.doc.title}
                  className="w-full h-[460px] rounded-xl border border-[#DCE8FB] dark:border-[#1B3562]"
                />
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9]">
                    Document Summary Sections
                  </p>
                  {previewDoc.doc.previewSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#E6EFFC] dark:border-[#193360] text-xs leading-relaxed"
                    >
                      {sec}
                    </div>
                  ))}
                  {!previewDoc.blobUrl && (
                    <p className="text-xs text-[#516382] dark:text-[#96AED6]">
                      This is a structured summary document entry. Upload a PDF/Office file above to store and serve a downloadable binary file.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Document"
        message={`Delete "${deleteTarget?.title}" from your public Documents library?`}
        confirmLabel="Delete Document"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft(
            (prev) => ({
              ...prev,
              documents: prev.documents.filter((d) => d.id !== deleteTarget.id),
            }),
            { action: 'Deleted document', module: 'Documents', detail: deleteTarget.title }
          );
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
