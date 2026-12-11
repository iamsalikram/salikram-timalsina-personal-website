import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useCms } from '../CmsContext';
import type { CmsFooterConfig, CmsFooterLink } from '../types';
import { generateId } from '../utils/sanitize';
import { ImageField } from './shared/ImageField';

export function FooterManager() {
  const { draftBundle, updateDraft } = useCms();
  const footer = draftBundle.footerConfig;

  const updateFooter = (updater: (prev: CmsFooterConfig) => CmsFooterConfig, detail: string) => {
    updateDraft(
      (prev) => ({
        ...prev,
        footerConfig: updater(prev.footerConfig),
      }),
      { action: 'Updated Footer', module: 'Footer Manager', detail }
    );
  };

  const usefulLinks = [...footer.usefulLinks].sort((a, b) => a.order - b.order);
  const legalLinks = [...footer.legalLinks].sort((a, b) => a.order - b.order);

  const moveLink = (listKey: 'usefulLinks' | 'legalLinks', id: string, dir: -1 | 1) => {
    const sorted = [...footer[listKey]].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((l) => l.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    updateFooter(
      (f) => ({ ...f, [listKey]: sorted.map((l, i) => ({ ...l, order: i })) }),
      `Reordered ${listKey}`
    );
  };

  const updateLink = (
    listKey: 'usefulLinks' | 'legalLinks',
    id: string,
    patch: Partial<CmsFooterLink>
  ) => {
    updateFooter(
      (f) => ({
        ...f,
        [listKey]: f[listKey].map((l) => (l.id === id ? { ...l, ...patch } : l)),
      }),
      `Edited ${listKey}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Brand & Copy */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Footer Branding & Intro
        </h2>

        <ImageField
          label="Custom Footer Logo"
          value={footer.footerLogo}
          folder="Uploads"
          onChange={(url) =>
            updateFooter((f) => ({ ...f, footerLogo: url, useCustomLogo: Boolean(url) }), 'Updated footer logo')
          }
        />

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={footer.useCustomLogo}
            onChange={(e) =>
              updateFooter((f) => ({ ...f, useCustomLogo: e.target.checked }), 'Toggled custom footer logo')
            }
          />
          <span>Use uploaded custom image logo in footer</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Name</label>
            <input
              type="text"
              value={footer.siteName}
              onChange={(e) => updateFooter((f) => ({ ...f, siteName: e.target.value }), 'Updated footer name')}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Tagline</label>
            <input
              type="text"
              value={footer.tagline}
              onChange={(e) => updateFooter((f) => ({ ...f, tagline: e.target.value }), 'Updated tagline')}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Short Description</label>
          <textarea
            rows={2}
            value={footer.intro}
            onChange={(e) => updateFooter((f) => ({ ...f, intro: e.target.value }), 'Updated footer intro')}
            className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Background Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={footer.backgroundColor}
                onChange={(e) =>
                  updateFooter((f) => ({ ...f, backgroundColor: e.target.value }), 'Updated footer bg color')
                }
                className="w-10 h-9 rounded border border-[#DCE8FB] cursor-pointer"
              />
              <input
                type="text"
                value={footer.backgroundColor}
                onChange={(e) =>
                  updateFooter((f) => ({ ...f, backgroundColor: e.target.value }), 'Updated footer bg color')
                }
                className="flex-1 h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Footer Text Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={footer.textColor}
                onChange={(e) =>
                  updateFooter((f) => ({ ...f, textColor: e.target.value }), 'Updated footer text color')
                }
                className="w-10 h-9 rounded border border-[#DCE8FB] cursor-pointer"
              />
              <input
                type="text"
                value={footer.textColor}
                onChange={(e) =>
                  updateFooter((f) => ({ ...f, textColor: e.target.value }), 'Updated footer text color')
                }
                className="flex-1 h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Columns Layout</label>
            <select
              value={footer.layoutColumns}
              onChange={(e) =>
                updateFooter(
                  (f) => ({ ...f, layoutColumns: e.target.value as '3-col' | '4-col' }),
                  'Updated footer layout'
                )
              }
              className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            >
              <option value="3-col">3 Balanced Columns</option>
              <option value="4-col">4 Compact Columns</option>
            </select>
          </div>
        </div>
      </div>

      {/* Useful Links */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">Useful Links</h2>
            <input
              type="text"
              value={footer.usefulLinksHeading}
              onChange={(e) =>
                updateFooter((f) => ({ ...f, usefulLinksHeading: e.target.value }), 'Updated links heading')
              }
              className="h-8 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              updateFooter(
                (f) => ({
                  ...f,
                  usefulLinks: [
                    ...f.usefulLinks,
                    { id: generateId('fl'), label: 'New Link', to: '/', visible: true, order: usefulLinks.length },
                  ],
                }),
                'Added footer link'
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Link</span>
          </button>
        </div>

        <div className="space-y-2">
          {usefulLinks.map((link, idx) => (
            <div key={link.id} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateLink('usefulLinks', link.id, { label: e.target.value })}
                className="flex-1 min-w-[140px] h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              />
              <input
                type="text"
                value={link.to}
                onChange={(e) => updateLink('usefulLinks', link.id, { to: e.target.value })}
                className="flex-1 min-w-[140px] h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => moveLink('usefulLinks', link.id, -1)}
                disabled={idx === 0}
                className="w-8 h-8 rounded border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => moveLink('usefulLinks', link.id, 1)}
                disabled={idx === usefulLinks.length - 1}
                className="w-8 h-8 rounded border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateFooter(
                    (f) => ({ ...f, usefulLinks: f.usefulLinks.filter((l) => l.id !== link.id) }),
                    'Removed footer link'
                  )
                }
                className="w-8 h-8 rounded border border-red-200 dark:border-red-900 text-red-600 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter & Legal / Bottom */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Newsletter & Copyright Section
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Newsletter Heading</label>
            <input
              type="text"
              value={footer.newsletterHeading}
              onChange={(e) =>
                updateFooter((f) => ({ ...f, newsletterHeading: e.target.value }), 'Updated newsletter heading')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Input Placeholder</label>
            <input
              type="text"
              value={footer.newsletterPlaceholder}
              onChange={(e) =>
                updateFooter((f) => ({ ...f, newsletterPlaceholder: e.target.value }), 'Updated placeholder')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Button Label</label>
            <input
              type="text"
              value={footer.newsletterButtonLabel}
              onChange={(e) =>
                updateFooter((f) => ({ ...f, newsletterButtonLabel: e.target.value }), 'Updated button label')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Copyright Text</label>
          <input
            type="text"
            value={footer.copyrightText}
            onChange={(e) =>
              updateFooter((f) => ({ ...f, copyrightText: e.target.value }), 'Updated copyright text')
            }
            className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold">Legal Bottom Links</p>
          {legalLinks.map((link) => (
            <div key={link.id} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateLink('legalLinks', link.id, { label: e.target.value })}
                className="flex-1 h-8 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              />
              <input
                type="text"
                value={link.to}
                onChange={(e) => updateLink('legalLinks', link.id, { to: e.target.value })}
                className="flex-1 h-8 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
              />
            </div>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={footer.showAdminEntryLink}
            onChange={(e) =>
              updateFooter((f) => ({ ...f, showAdminEntryLink: e.target.checked }), 'Toggled footer admin entry button')
            }
          />
          <span>Show subtle temporary Admin Panel button below footer copyright</span>
        </label>
      </div>
    </div>
  );
}
