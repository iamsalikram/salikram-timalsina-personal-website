import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { SocialGlyph } from '../../components/Brand/SocialIcons';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { useCms } from '../CmsContext';
import type { CmsSocialPlatform, SocialPlatformName } from '../types';
import { generateId, sanitizeUrl } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

const PLATFORMS: SocialPlatformName[] = [
  'YouTube',
  'Facebook',
  'Instagram',
  'TikTok',
  'LinkedIn',
  'Threads',
  'Other',
];

export function SocialMediaManager() {
  const { draftBundle, updateDraft } = useCms();
  const [editing, setEditing] = useState<CmsSocialPlatform | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsSocialPlatform | null>(null);

  const items = [...draftBundle.socialLinks].sort((a, b) => a.order - b.order);

  const handleCreate = () => {
    setEditing({
      id: generateId('soc'),
      platform: 'LinkedIn',
      profileName: draftBundle.generalSettings.siteName,
      handle: '@salikramtimalsina',
      profileUrl: 'https://linkedin.com',
      iconName: 'LinkedIn',
      ctaLabel: 'Follow Profile',
      activitySummary: 'Latest professional updates and stories.',
      previewImage: '/images/blog-productivity.png',
      previewLabel: 'Featured Profile',
      embedUrl: '',
      visible: true,
      featuredOnHome: false,
      order: items.length,
    });
  };

  const handleSave = async (item: CmsSocialPlatform) => {
    const exists = draftBundle.socialLinks.some((s) => s.id === item.id);
    const prepared: CmsSocialPlatform = {
      ...item,
      profileUrl: sanitizeUrl(item.profileUrl, 'https://'),
      embedUrl: item.embedUrl.trim() ? sanitizeUrl(item.embedUrl, '') : '',
    };
    await updateDraft(
      (prev) => ({
        ...prev,
        socialLinks: exists
          ? prev.socialLinks.map((s) => (s.id === prepared.id ? prepared : s))
          : [...prev.socialLinks, prepared],
      }),
      {
        action: exists ? 'Updated social platform' : 'Added social platform',
        module: 'Social Media',
        detail: `${prepared.platform} (${prepared.handle})`,
      }
    );
    setEditing(null);
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const sorted = [...items];
    const idx = sorted.findIndex((s) => s.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((s, i) => ({ ...s, order: i }));
    await updateDraft((prev) => ({ ...prev, socialLinks: reindexed }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
            Social Media Profiles & Embeds
          </h2>
          <p className="text-xs text-[#516382] dark:text-[#96AED6]">
            Manage real social links, showcase cards, and official embed URLs. Never displays fabricated follower counts.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Social Platform</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((soc, idx) => (
          <div
            key={soc.id}
            className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D] shrink-0">
                <SafeImage
                  src={soc.previewImage}
                  alt={soc.profileName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0878F9]">
                    <SocialGlyph name={soc.iconName} className="w-3.5 h-3.5" />
                    <span>{soc.platform}</span>
                  </span>
                  {soc.featuredOnHome && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFF8E6] text-[#9A6E00] dark:bg-[#2A2008] dark:text-[#FFB900]">
                      Homepage Card
                    </span>
                  )}
                  {!soc.visible && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-[#071A3A] dark:text-white truncate">
                  {soc.profileName} · {soc.handle}
                </p>
                <a
                  href={sanitizeUrl(soc.profileUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-[#0878F9] hover:underline truncate max-w-full"
                >
                  <span className="truncate">{soc.profileUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(soc.id, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(soc.id, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="Move down"
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateDraft((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, featuredOnHome: !s.featuredOnHome } : s
                      ),
                    }));
                  }}
                  title="Feature on Homepage Showcase"
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                    soc.featuredOnHome
                      ? 'border-[#FFB900] bg-[#FFF8E6] dark:bg-[#2A2008] text-[#B88000] dark:text-[#FFB900]'
                      : 'border-[#DCE8FB] dark:border-[#1E3A6E] text-[#516382]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${soc.featuredOnHome ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await updateDraft((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, visible: !s.visible } : s
                      ),
                    }));
                  }}
                  title={soc.visible ? 'Hide' : 'Show'}
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center cursor-pointer"
                >
                  {soc.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-500" />}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditing({ ...soc })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(soc)}
                  aria-label={`Delete ${soc.platform}`}
                  className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">
                Configure Social Platform
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Platform</label>
                  <select
                    value={editing.platform}
                    onChange={(e) => {
                      const platform = e.target.value as SocialPlatformName;
                      setEditing({ ...editing, platform, iconName: platform });
                    }}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Handle / Username</label>
                  <input
                    type="text"
                    value={editing.handle}
                    onChange={(e) => setEditing({ ...editing, handle: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Profile Name</label>
                  <input
                    type="text"
                    value={editing.profileName}
                    onChange={(e) => setEditing({ ...editing, profileName: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Button / CTA Label</label>
                  <input
                    type="text"
                    value={editing.ctaLabel}
                    onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Profile URL *</label>
                <input
                  type="url"
                  value={editing.profileUrl}
                  onChange={(e) => setEditing({ ...editing, profileUrl: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Official Embed URL (Optional YouTube/Vimeo/Social iframe URL)
                </label>
                <input
                  type="url"
                  value={editing.embedUrl}
                  onChange={(e) => setEditing({ ...editing, embedUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <ImageField
                label="Showcase Card Image"
                value={editing.previewImage}
                folder="Uploads"
                onChange={(url) => setEditing({ ...editing, previewImage: url })}
              />

              <div>
                <label className="block text-xs font-semibold mb-1">Activity Summary</label>
                <textarea
                  rows={2}
                  value={editing.activitySummary}
                  onChange={(e) => setEditing({ ...editing, activitySummary: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.visible}
                    onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                  />
                  <span>Visible in Footer & Contact Links</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featuredOnHome}
                    onChange={(e) => setEditing({ ...editing, featuredOnHome: e.target.checked })}
                  />
                  <span>Show Showcase Card on Homepage</span>
                </label>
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
                onClick={() => handleSave(editing)}
                className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
              >
                Save Platform
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Social Profile"
        message={`Remove "${deleteTarget?.platform}" from your social links and showcase?`}
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft(
            (prev) => ({
              ...prev,
              socialLinks: prev.socialLinks.filter((s) => s.id !== deleteTarget.id),
            }),
            { action: 'Removed social platform', module: 'Social Media', detail: deleteTarget.platform }
          );
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
