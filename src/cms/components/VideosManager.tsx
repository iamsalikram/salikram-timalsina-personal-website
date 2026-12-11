import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  Film,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { useCms } from '../CmsContext';
import type { CmsVideo, PublishStatus } from '../types';
import { generateId, isSafeUrl, parseVideoEmbedUrl, slugify } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

interface VideosManagerProps {
  searchQuery: string;
}

export function VideosManager({ searchQuery }: VideosManagerProps) {
  const { draftBundle, updateDraft } = useCms();
  const [editing, setEditing] = useState<CmsVideo | null>(null);
  const [previewVideo, setPreviewVideo] = useState<CmsVideo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsVideo | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');

  const videos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...draftBundle.videos]
      .sort((a, b) => a.order - b.order)
      .filter((v) => {
        const matchStatus = statusFilter === 'all' || v.status === statusFilter;
        const matchQ =
          !q ||
          v.title.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q);
        return matchStatus && matchQ;
      });
  }, [draftBundle.videos, searchQuery, statusFilter]);

  const handleCreate = () => {
    setEditing({
      id: generateId('vid'),
      slug: `new-video-${draftBundle.videos.length + 1}`,
      title: '',
      description: '',
      category: 'Travel & Vlogs',
      tags: ['Video'],
      publishedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      duration: '08:00',
      thumbnail: '/images/explore-videos.png',
      thumbnailAlt: 'Video thumbnail',
      videoUrl: '',
      embedUrl: '',
      highlights: [''],
      featured: false,
      order: draftBundle.videos.length,
      status: 'draft',
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = async (vid: CmsVideo) => {
    const title = vid.title.trim() || 'Untitled Video';
    const rawSlug = slugify(vid.slug || title) || `video-${Date.now().toString(36)}`;
    const computedEmbed = vid.embedUrl.trim()
      ? parseVideoEmbedUrl(vid.embedUrl)
      : vid.videoUrl.trim()
      ? parseVideoEmbedUrl(vid.videoUrl)
      : '';

    const prepared: CmsVideo = {
      ...vid,
      title,
      slug: rawSlug,
      embedUrl: computedEmbed,
      highlights: vid.highlights.map((h) => h.trim()).filter(Boolean),
      tags: vid.tags.map((t) => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    };

    const exists = draftBundle.videos.some((v) => v.id === prepared.id);
    await updateDraft(
      (prev) => ({
        ...prev,
        videos: exists
          ? prev.videos.map((v) => (v.id === prepared.id ? prepared : v))
          : [...prev.videos, prepared],
      }),
      {
        action: exists ? 'Updated video' : 'Added video',
        module: 'Videos',
        detail: `${prepared.title} (${prepared.status})`,
      }
    );
    setEditing(null);
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const sorted = [...draftBundle.videos].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((v) => v.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((v, i) => ({ ...v, order: i }));
    await updateDraft(
      (prev) => ({ ...prev, videos: reindexed }),
      { action: 'Reordered videos', module: 'Videos', detail: sorted[target].title }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562]">
        <div className="flex items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#0878F9] text-white'
                  : 'bg-[#F1F7FF] dark:bg-[#0D2145] text-[#516382] dark:text-[#96AED6]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Video</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {videos.map((vid, idx) => (
          <div
            key={vid.id}
            className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#EAF2FE] dark:bg-[#10264D] relative">
              <SafeImage
                src={vid.thumbnail}
                alt={vid.thumbnailAlt || vid.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-[#00132F]/85 text-white text-[11px] font-bold">
                {vid.duration}
              </span>
              <span
                className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  vid.status === 'published'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {vid.status}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#0878F9] dark:text-[#63AAFF]">
                  <span>{vid.category}</span>
                  {vid.embedUrl ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Embed Linked</span>
                  ) : (
                    <span className="text-[#6B7E9D]">Story Preview Mode</span>
                  )}
                </div>
                <h3 className="mt-1 text-base font-bold text-[#071A3A] dark:text-white line-clamp-1">
                  {vid.title}
                </h3>
                <p className="mt-1 text-xs text-[#516382] dark:text-[#96AED6] line-clamp-2">
                  {vid.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(vid.id, -1)}
                    disabled={idx === 0}
                    aria-label="Move video earlier"
                    className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(vid.id, 1)}
                    disabled={idx === videos.length - 1}
                    aria-label="Move video later"
                    className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDraft((prev) => ({
                        ...prev,
                        videos: prev.videos.map((v) =>
                          v.id === vid.id ? { ...v, featured: !v.featured } : v
                        ),
                      }));
                    }}
                    title="Toggle Featured"
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                      vid.featured
                        ? 'border-[#FFB900] bg-[#FFF8E6] dark:bg-[#2A2008] text-[#B88000] dark:text-[#FFB900]'
                        : 'border-[#DCE8FB] dark:border-[#1E3A6E] text-[#516382]'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${vid.featured ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewVideo(vid)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F1F7FF] dark:bg-[#0D2145] text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...vid })}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(vid)}
                    aria-label={`Delete ${vid.title}`}
                    className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Video Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">
                {draftBundle.videos.some((v) => v.id === editing.id) ? 'Edit Video' : 'Add New Video'}
              </h3>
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
                <label className="block text-xs font-semibold mb-1">Video Title *</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  YouTube or Vimeo URL (auto-converts to embed URL)
                </label>
                <input
                  type="url"
                  value={editing.videoUrl}
                  onChange={(e) => {
                    const videoUrl = e.target.value;
                    setEditing({
                      ...editing,
                      videoUrl,
                      embedUrl: parseVideoEmbedUrl(videoUrl),
                    });
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/... or https://vimeo.com/..."
                  className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
                {editing.embedUrl && (
                  <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                    Embed URL: {editing.embedUrl}
                  </p>
                )}
              </div>

              <ImageField
                label="Video Thumbnail"
                value={editing.thumbnail}
                folder="Videos"
                onChange={(url, alt) =>
                  setEditing({
                    ...editing,
                    thumbnail: url,
                    thumbnailAlt: alt || editing.thumbnailAlt,
                  })
                }
              />

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
                  <label className="block text-xs font-semibold mb-1">Duration</label>
                  <input
                    type="text"
                    value={editing.duration}
                    onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                    placeholder="08:42"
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
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Video Chapters / Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editing.highlights.join('\n')}
                  onChange={(e) =>
                    setEditing({ ...editing, highlights: e.target.value.split('\n') })
                  }
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                <span>Feature on Homepage Videos Section</span>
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
                Save Video
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Embed Preview Modal */}
      {previewVideo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#00132F]/80 backdrop-blur-sm"
          onClick={() => setPreviewVideo(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#071A3A] dark:text-white truncate">
                {previewVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[16/9] bg-black">
              {previewVideo.embedUrl && isSafeUrl(previewVideo.embedUrl) ? (
                <iframe
                  src={previewVideo.embedUrl}
                  title={previewVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full relative">
                  <SafeImage
                    src={previewVideo.thumbnail}
                    alt={previewVideo.title}
                    className="w-full h-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4 text-center bg-black/40">
                    <Film className="w-8 h-8 mb-2 text-[#FFB900]" />
                    <p className="text-sm font-bold">No external YouTube/Vimeo embed link yet</p>
                    <p className="text-xs text-white/80 mt-1">
                      Add a YouTube or Vimeo link in the video editor to enable inline streaming playback.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Video"
        message={`Remove "${deleteTarget?.title}" from your video showcase?`}
        confirmLabel="Delete Video"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft(
            (prev) => ({
              ...prev,
              videos: prev.videos.filter((v) => v.id !== deleteTarget.id),
            }),
            { action: 'Deleted video', module: 'Videos', detail: deleteTarget.title }
          );
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
