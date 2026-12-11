import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  GripVertical,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { useCms } from '../CmsContext';
import type { CmsGalleryPhoto, PublishStatus } from '../types';
import { generateId } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

interface GalleryManagerProps {
  searchQuery: string;
}

export function GalleryManager({ searchQuery }: GalleryManagerProps) {
  const { draftBundle, updateDraft, uploadMedia } = useCms();
  const [editing, setEditing] = useState<CmsGalleryPhoto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsGalleryPhoto | null>(null);
  const [albumFilter, setAlbumFilter] = useState('All');
  const [newAlbumName, setNewAlbumName] = useState('');
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const albums = useMemo(() => {
    const set = new Set<string>(['All', ...draftBundle.galleryAlbums]);
    draftBundle.gallery.forEach((p) => {
      if (p.album) set.add(p.album);
    });
    return Array.from(set);
  }, [draftBundle.galleryAlbums, draftBundle.gallery]);

  const photos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...draftBundle.gallery]
      .sort((a, b) => a.order - b.order)
      .filter((p) => {
        const matchAlbum = albumFilter === 'All' || p.album === albumFilter;
        const matchQ =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.caption.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q);
        return matchAlbum && matchQ;
      });
  }, [draftBundle.gallery, searchQuery, albumFilter]);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingBatch(true);
    try {
      const added: CmsGalleryPhoto[] = [];
      let baseOrder = draftBundle.gallery.length;
      for (const file of files) {
        const media = await uploadMedia(file, { folder: 'Gallery' });
        added.push({
          id: generateId('gal'),
          title: media.name,
          caption: '',
          description: '',
          alt: media.alt || media.name,
          category: 'Travel',
          album: albumFilter === 'All' ? draftBundle.galleryAlbums[0] || 'Himalayan Peaks' : albumFilter,
          location: 'Nepal',
          capturedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          cameraMeta: 'Digital Photography',
          image: media.url,
          mediaId: media.id,
          featured: false,
          visible: true,
          order: baseOrder++,
          status: 'published',
          updatedAt: new Date().toISOString(),
        });
      }
      await updateDraft(
        (prev) => ({
          ...prev,
          gallery: [...prev.gallery, ...added],
        }),
        {
          action: 'Uploaded gallery images',
          module: 'Gallery',
          detail: `${added.length} image(s) added`,
        }
      );
    } finally {
      setUploadingBatch(false);
      e.target.value = '';
    }
  };

  const handleAddAlbum = async () => {
    const name = newAlbumName.trim();
    if (!name || draftBundle.galleryAlbums.includes(name)) return;
    await updateDraft(
      (prev) => ({ ...prev, galleryAlbums: [...prev.galleryAlbums, name] }),
      { action: 'Created gallery album', module: 'Gallery', detail: name }
    );
    setNewAlbumName('');
  };

  const handleCreateSingle = () => {
    setEditing({
      id: generateId('gal'),
      title: 'New Photo',
      caption: '',
      description: '',
      alt: '',
      category: 'Mountains',
      album: draftBundle.galleryAlbums[0] || 'Himalayan Peaks',
      location: 'Nepal',
      capturedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      cameraMeta: 'Digital Camera',
      image: '/images/gallery-1.png',
      featured: false,
      visible: true,
      order: draftBundle.gallery.length,
      status: 'published',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = async (item: CmsGalleryPhoto) => {
    const exists = draftBundle.gallery.some((g) => g.id === item.id);
    const updatedItem = { ...item, updatedAt: new Date().toISOString() };
    await updateDraft(
      (prev) => ({
        ...prev,
        gallery: exists
          ? prev.gallery.map((g) => (g.id === item.id ? updatedItem : g))
          : [...prev.gallery, updatedItem],
      }),
      {
        action: exists ? 'Updated gallery photo' : 'Added gallery photo',
        module: 'Gallery',
        detail: item.title,
      }
    );
    setEditing(null);
  };

  const reorderIds = async (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const sorted = [...draftBundle.gallery].sort((a, b) => a.order - b.order);
    const fromIdx = sorted.findIndex((p) => p.id === sourceId);
    const toIdx = sorted.findIndex((p) => p.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    const reindexed = sorted.map((p, i) => ({ ...p, order: i }));
    await updateDraft(
      (prev) => ({ ...prev, gallery: reindexed }),
      { action: 'Reordered gallery photos', module: 'Gallery', detail: moved.title }
    );
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const sorted = [...draftBundle.gallery].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((p, i) => ({ ...p, order: i }));
    await updateDraft((prev) => ({ ...prev, gallery: reindexed }));
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={albumFilter}
            onChange={(e) => setAlbumFilter(e.target.value)}
            aria-label="Filter by album"
            className="h-9 px-3 rounded-lg bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
          >
            {albums.map((alb) => (
              <option key={alb} value={alb}>
                Album: {alb}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newAlbumName}
              onChange={(e) => setNewAlbumName(e.target.value)}
              placeholder="New album name..."
              className="h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs w-40"
            />
            <button
              type="button"
              onClick={handleAddAlbum}
              className="h-9 px-3 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] hover:border-[#0878F9] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#0878F9]" />
              <span>Add Album</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAF3FF] dark:bg-[#132B57] text-[#0878F9] dark:text-[#63AAFF] hover:bg-[#0878F9] hover:text-white text-xs font-bold cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingBatch ? 'Uploading...' : 'Multi-Upload Photos'}</span>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploadingBatch}
              onChange={handleMultiUpload}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={handleCreateSingle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Photo Entry</span>
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            draggable
            onDragStart={() => setDragId(photo.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragId) reorderIds(dragId, photo.id);
              setDragId(null);
            }}
            className={`bg-white dark:bg-[#0A1A36] rounded-2xl border overflow-hidden flex flex-col transition-all ${
              photo.visible
                ? 'border-[#DCE8FB] dark:border-[#1B3562]'
                : 'border-dashed border-amber-400 opacity-75'
            }`}
          >
            <div className="aspect-[4/3] bg-[#EAF2FE] dark:bg-[#10264D] relative group">
              <SafeImage
                src={photo.image}
                alt={photo.alt || photo.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 flex items-center gap-1">
                <span className="p-1 rounded bg-black/55 text-white cursor-grab" title="Drag to reorder">
                  <GripVertical className="w-3.5 h-3.5" />
                </span>
                <span className="px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">
                  {photo.category}
                </span>
              </div>
              {photo.featured && (
                <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FFB900] text-[#071A3A] flex items-center justify-center shadow">
                  <Star className="w-3.5 h-3.5 fill-current" />
                </span>
              )}
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
              <div>
                <h4 className="text-sm font-bold text-[#071A3A] dark:text-white truncate">
                  {photo.title}
                </h4>
                <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                  {photo.album} · {photo.location}
                </p>
                {photo.caption && (
                  <p className="text-xs text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 mt-1">
                    {photo.caption}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(photo.id, -1)}
                    disabled={index === 0}
                    aria-label="Move photo up"
                    className="w-7 h-7 rounded border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(photo.id, 1)}
                    disabled={index === photos.length - 1}
                    aria-label="Move photo down"
                    className="w-7 h-7 rounded border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDraft((prev) => ({
                        ...prev,
                        gallery: prev.gallery.map((g) =>
                          g.id === photo.id ? { ...g, visible: !g.visible } : g
                        ),
                      }));
                    }}
                    title={photo.visible ? 'Hide photo' : 'Show photo'}
                    className="w-7 h-7 rounded border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center cursor-pointer"
                  >
                    {photo.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-amber-500" />}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...photo })}
                    className="px-2.5 py-1 rounded bg-[#0878F9] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(photo)}
                    aria-label={`Delete ${photo.title}`}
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

      {/* Edit Photo Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">Edit Gallery Photo</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-[#122952] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <ImageField
                label="Photo Image"
                value={editing.image}
                folder="Gallery"
                onChange={(url, alt) =>
                  setEditing({ ...editing, image: url, alt: alt || editing.alt })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Photo Title</label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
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
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Caption</label>
                <input
                  type="text"
                  value={editing.caption}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description / Story</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Album</label>
                  <select
                    value={editing.album}
                    onChange={(e) => setEditing({ ...editing, album: e.target.value })}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    {albums
                      .filter((a) => a !== 'All')
                      .map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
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
                  <label className="block text-xs font-semibold mb-1">Location</label>
                  <input
                    type="text"
                    value={editing.location}
                    onChange={(e) => setEditing({ ...editing, location: e.target.value })}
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

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.visible}
                    onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                  />
                  <span>Visible in Public Gallery</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  <span>Featured in Homepage Gallery Bento</span>
                </label>
              </div>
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
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Photo"
        message={`Remove "${deleteTarget?.title}" from the Gallery? (The underlying file remains safely in Media Library unless deleted there.)`}
        confirmLabel="Remove Photo"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft(
            (prev) => ({
              ...prev,
              gallery: prev.gallery.filter((g) => g.id !== deleteTarget.id),
            }),
            { action: 'Deleted gallery photo', module: 'Gallery', detail: deleteTarget.title }
          );
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
