import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useCms } from '../CmsContext';
import type { CmsTickerItem } from '../types';
import { generateId, sanitizeUrl } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';

export function LatestUpdatesManager() {
  const { draftBundle, updateDraft } = useCms();
  const [editing, setEditing] = useState<CmsTickerItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsTickerItem | null>(null);

  const items = [...draftBundle.updatesTicker].sort((a, b) => a.order - b.order);
  const tickerCfg = draftBundle.homeConfig.ticker;

  const destinationPresets = [
    { label: 'Home (/)', value: '/' },
    { label: 'Articles (/articles)', value: '/articles' },
    { label: 'Videos (/videos)', value: '/videos' },
    { label: 'Gallery (/gallery)', value: '/gallery' },
    { label: 'Documents (/documents)', value: '/documents' },
    { label: 'Contact (/contact)', value: '/contact' },
    ...draftBundle.articles.slice(0, 6).map((a) => ({
      label: `Article: ${a.title}`,
      value: `/articles/${a.slug}`,
    })),
  ];

  const handleSaveItem = async (item: CmsTickerItem) => {
    const exists = draftBundle.updatesTicker.some((t) => t.id === item.id);
    const prepared: CmsTickerItem = {
      ...item,
      text: item.text.trim() || 'Update announcement',
      route: sanitizeUrl(item.route, '/'),
    };
    await updateDraft(
      (prev) => ({
        ...prev,
        updatesTicker: exists
          ? prev.updatesTicker.map((t) => (t.id === prepared.id ? prepared : t))
          : [...prev.updatesTicker, prepared],
      }),
      { action: exists ? 'Updated ticker item' : 'Added ticker item', module: 'Latest Updates', detail: prepared.text }
    );
    setEditing(null);
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const sorted = [...items];
    const idx = sorted.findIndex((t) => t.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((t, i) => ({ ...t, order: i }));
    await updateDraft((prev) => ({ ...prev, updatesTicker: reindexed }));
  };

  return (
    <div className="space-y-6">
      {/* Global Ticker Behavior Settings */}
      <div className="bg-white dark:bg-[#0A1A36] p-5 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
              Latest Updates Ticker Bar Settings
            </h2>
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">
              Control ticker visibility, scroll speed, ribbon style, and messages.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={tickerCfg.visible}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homeConfig: {
                    ...prev.homeConfig,
                    ticker: { ...prev.homeConfig.ticker, visible: e.target.checked },
                  },
                }))
              }
            />
            <span>Show Updates Ticker on Homepage</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Badge Label</label>
            <input
              type="text"
              value={tickerCfg.badgeLabel}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homeConfig: {
                    ...prev.homeConfig,
                    ticker: { ...prev.homeConfig.ticker, badgeLabel: e.target.value },
                  },
                }))
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Animation Loop Duration ({tickerCfg.speedSeconds}s)
            </label>
            <input
              type="range"
              min={15}
              max={60}
              value={tickerCfg.speedSeconds}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homeConfig: {
                    ...prev.homeConfig,
                    ticker: { ...prev.homeConfig.ticker, speedSeconds: Number(e.target.value) },
                  },
                }))
              }
              className="w-full accent-[#0878F9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Visual Style</label>
            <select
              value={tickerCfg.appearance}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  homeConfig: {
                    ...prev.homeConfig,
                    ticker: {
                      ...prev.homeConfig.ticker,
                      appearance: e.target.value as 'soft-blue' | 'navy' | 'gold-accent',
                    },
                  },
                }))
              }
              className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            >
              <option value="soft-blue">Soft Blue Surface</option>
              <option value="navy">Deep Navy Bar</option>
              <option value="gold-accent">Gold Accent Strip</option>
            </select>
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Ticker Messages ({items.length})
        </h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: generateId('tick'),
              badge: 'Update',
              text: '',
              route: '/articles',
              kind: 'article',
              active: true,
              publishedAt: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
              order: items.length,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Message</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="bg-white dark:bg-[#0A1A36] rounded-xl border border-[#DCE8FB] dark:border-[#1B3562] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#EAF3FF] dark:bg-[#112A57] text-[#0878F9] dark:text-[#63AAFF]">
                  {item.badge}
                </span>
                <span className="text-[11px] text-[#516382] dark:text-[#96AED6]">{item.publishedAt}</span>
                {!item.active && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    Disabled
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-[#071A3A] dark:text-white truncate">
                {item.text}
              </p>
              <p className="text-[11px] font-mono text-[#516382] dark:text-[#96AED6] truncate">
                Links to: {item.route}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleMove(item.id, -1)}
                disabled={idx === 0}
                aria-label="Move message up"
                className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(item.id, 1)}
                disabled={idx === items.length - 1}
                aria-label="Move message down"
                className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateDraft((prev) => ({
                    ...prev,
                    updatesTicker: prev.updatesTicker.map((t) =>
                      t.id === item.id ? { ...t, active: !t.active } : t
                    ),
                  }));
                }}
                className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center cursor-pointer"
                title={item.active ? 'Disable' : 'Enable'}
              >
                {item.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-500" />}
              </button>
              <button
                type="button"
                onClick={() => setEditing({ ...item })}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                aria-label="Delete ticker message"
                className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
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
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold">Ticker Update Item</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={editing.badge}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    placeholder="New Article / Gallery / Video"
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Date</label>
                  <input
                    type="text"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Announcement Message *</label>
                <input
                  type="text"
                  value={editing.text}
                  onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Destination Link / Route</label>
                <input
                  type="text"
                  value={editing.route}
                  onChange={(e) => setEditing({ ...editing, route: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setEditing({ ...editing, route: e.target.value });
                  }}
                  className="mt-1.5 w-full h-8 px-2 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[11px]"
                >
                  <option value="">Or pick a quick destination preset...</option>
                  {destinationPresets.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                <span>Active in Ticker</span>
              </label>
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
                onClick={() => handleSaveItem(editing)}
                className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
              >
                Save Update
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Ticker Message"
        message={`Delete "${deleteTarget?.text}" from the Latest Updates ticker?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft((prev) => ({
            ...prev,
            updatesTicker: prev.updatesTicker.filter((t) => t.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
