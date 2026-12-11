import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../CmsContext';
import type { CmsHeaderConfig, CmsNavItem } from '../types';
import { generateId } from '../utils/sanitize';
import { ImageField } from './shared/ImageField';

export function HeaderManager() {
  const { draftBundle, updateDraft } = useCms();
  const header = draftBundle.headerConfig;

  const updateHeader = (updater: (prev: CmsHeaderConfig) => CmsHeaderConfig, detail: string) => {
    updateDraft(
      (prev) => ({
        ...prev,
        headerConfig: updater(prev.headerConfig),
      }),
      { action: 'Updated Header & Navigation', module: 'Header', detail }
    );
  };

  const navItems = [...header.navItems].sort((a, b) => a.order - b.order);

  const handleMoveNav = (id: string, dir: -1 | 1) => {
    const sorted = [...navItems];
    const idx = sorted.findIndex((n) => n.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((n, i) => ({ ...n, order: i }));
    updateHeader((h) => ({ ...h, navItems: reindexed }), 'Reordered navigation');
  };

  const handleUpdateNav = (id: string, patch: Partial<CmsNavItem>) => {
    updateHeader(
      (h) => ({
        ...h,
        navItems: h.navItems.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      }),
      'Edited navigation link'
    );
  };

  const handleAddNav = () => {
    const newItem: CmsNavItem = {
      id: generateId('nav'),
      label: 'New Link',
      to: '/about',
      visible: true,
      order: navItems.length,
    };
    updateHeader((h) => ({ ...h, navItems: [...h.navItems, newItem] }), 'Added navigation item');
  };

  return (
    <div className="space-y-6">
      {/* Brand & Appearance */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Header Branding & Style
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageField
            label="Custom Header Logo (PNG/SVG)"
            value={header.mainLogo}
            folder="Uploads"
            onChange={(url) =>
              updateHeader((h) => ({ ...h, mainLogo: url, useCustomLogo: Boolean(url) }), 'Updated header logo')
            }
          />
          <ImageField
            label="Alternative / Dark Mode Logo"
            value={header.altLogo}
            folder="Uploads"
            onChange={(url) => updateHeader((h) => ({ ...h, altLogo: url }), 'Updated alt logo')}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={header.useCustomLogo}
            onChange={(e) =>
              updateHeader((h) => ({ ...h, useCustomLogo: e.target.checked }), 'Toggled custom logo')
            }
          />
          <span>Use uploaded custom image logo instead of default Himalayan vector emblem</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Site Name</label>
            <input
              type="text"
              value={header.siteName}
              onChange={(e) => updateHeader((h) => ({ ...h, siteName: e.target.value }), 'Updated site name')}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input
              type="text"
              value={header.tagline}
              onChange={(e) => updateHeader((h) => ({ ...h, tagline: e.target.value }), 'Updated header tagline')}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Header Surface</label>
            <select
              value={header.appearance}
              onChange={(e) =>
                updateHeader(
                  (h) => ({ ...h, appearance: e.target.value as CmsHeaderConfig['appearance'] }),
                  'Updated header style'
                )
              }
              className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            >
              <option value="glass">Glass Sticky</option>
              <option value="solid">Solid Background</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Search Placeholder</label>
            <input
              type="text"
              value={header.searchPlaceholder}
              onChange={(e) =>
                updateHeader((h) => ({ ...h, searchPlaceholder: e.target.value }), 'Updated search placeholder')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div className="flex items-end pb-1.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={header.showTagline}
                onChange={(e) =>
                  updateHeader((h) => ({ ...h, showTagline: e.target.checked }), 'Toggled tagline')
                }
              />
              <span>Show Tagline in Header</span>
            </label>
          </div>
          <div className="flex items-end gap-4 pb-1.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={header.showSearch}
                onChange={(e) =>
                  updateHeader((h) => ({ ...h, showSearch: e.target.checked }), 'Toggled search')
                }
              />
              <span>Search Bar</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={header.showThemeToggle}
                onChange={(e) =>
                  updateHeader((h) => ({ ...h, showThemeToggle: e.target.checked }), 'Toggled theme switch')
                }
              />
              <span>Theme Toggle</span>
            </label>
          </div>
        </div>
      </div>

      {/* Navigation Menu Items */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
              Main Navigation Menu
            </h2>
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">
              Rename, reorder, hide, add, or remove clean flat header links. Note: Admin routes never appear here.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddNav}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {navItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] flex flex-col sm:flex-row sm:items-center gap-2.5"
            >
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => handleUpdateNav(item.id, { label: e.target.value })}
                  placeholder="Label"
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
                />
                <input
                  type="text"
                  value={item.to}
                  onChange={(e) => handleUpdateNav(item.id, { to: e.target.value })}
                  placeholder="/path or https://..."
                  className="h-9 px-3 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMoveNav(item.id, -1)}
                  disabled={idx === 0}
                  aria-label="Move menu item up"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveNav(item.id, 1)}
                  disabled={idx === navItems.length - 1}
                  aria-label="Move menu item down"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateNav(item.id, { visible: !item.visible })}
                  title={item.visible ? 'Hide' : 'Show'}
                  className="w-8 h-8 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center cursor-pointer"
                >
                  {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-amber-500" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateHeader(
                      (h) => ({ ...h, navItems: h.navItems.filter((n) => n.id !== item.id) }),
                      `Removed nav item ${item.label}`
                    )
                  }
                  aria-label={`Delete ${item.label}`}
                  className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
