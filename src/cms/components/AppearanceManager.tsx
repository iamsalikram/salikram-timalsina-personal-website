import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useCms } from '../CmsContext';
import { createInitialCmsBundle } from '../seed/initialBundle';
import type { CmsAppearanceConfig } from '../types';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

const HEADING_FONTS = [
  "'Plus Jakarta Sans', sans-serif",
  "'Playfair Display', Georgia, serif",
  "'DM Sans', sans-serif",
  "'Lora', Georgia, serif",
];

const BODY_FONTS = [
  "'Plus Jakarta Sans', sans-serif",
  "'DM Sans', sans-serif",
  "system-ui, -apple-system, sans-serif",
  "'Lora', Georgia, serif",
];

export function AppearanceManager() {
  const { draftBundle, updateDraft } = useCms();
  const [confirmReset, setConfirmReset] = useState(false);

  const app = draftBundle.appearance;

  const updateAppearance = (
    updater: (prev: CmsAppearanceConfig) => CmsAppearanceConfig,
    detail: string
  ) => {
    updateDraft(
      (prev) => ({
        ...prev,
        appearance: updater(prev.appearance),
      }),
      { action: 'Updated Website Appearance', module: 'Appearance', detail }
    );
  };

  const colorFields: { key: keyof CmsAppearanceConfig['colors']; label: string }[] = [
    { key: 'primary', label: 'Primary Accent Color' },
    { key: 'secondary', label: 'Secondary / Navy Color' },
    { key: 'accent', label: 'Highlight / Gold Accent' },
    { key: 'headingLight', label: 'Heading Text (Light Mode)' },
    { key: 'headingDark', label: 'Heading Text (Dark Mode)' },
    { key: 'bodyLight', label: 'Body Text (Light Mode)' },
    { key: 'bodyDark', label: 'Body Text (Dark Mode)' },
    { key: 'bgLight', label: 'Page Background (Light)' },
    { key: 'bgDark', label: 'Page Background (Dark)' },
    { key: 'cardLight', label: 'Card Surface (Light)' },
    { key: 'cardDark', label: 'Card Surface (Dark)' },
    { key: 'footerBg', label: 'Footer Background' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
            Colors, Typography, Branding & Layout
          </h2>
          <p className="text-xs text-[#516382] dark:text-[#96AED6]">
            Customize visual tokens live. Changes apply to CSS variables across the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] hover:border-[#0878F9] text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Default Branding</span>
        </button>
      </div>

      {/* Live Preview Strip */}
      <div
        className="rounded-2xl border p-6 transition-all"
        style={{
          backgroundColor: app.colors.bgLight,
          borderColor: app.colors.borderLight,
          fontFamily: app.typography.bodyFont,
        }}
      >
        <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: app.colors.primary }}>
          Live Theme Token Preview
        </p>
        <h3
          className="text-2xl mb-1.5"
          style={{
            color: app.colors.headingLight,
            fontFamily: app.typography.headingFont,
            fontWeight: Number(app.typography.headingWeight),
          }}
        >
          Salikram Timalsina — Explore · Learn · Inspire
        </h3>
        <p className="text-sm max-w-2xl mb-4" style={{ color: app.colors.bodyLight, lineHeight: app.typography.lineHeight }}>
          This live preview card reflects your primary accent, heading typography, body line height, and button radius choices.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <span
            className={`px-4 py-2 text-xs font-bold text-white ${
              app.layout.buttonStyle === 'pill' ? 'rounded-full' : 'rounded-lg'
            }`}
            style={{ backgroundColor: app.colors.primary }}
          >
            Primary Action
          </span>
          <span
            className={`px-4 py-2 text-xs font-bold ${
              app.layout.buttonStyle === 'pill' ? 'rounded-full' : 'rounded-lg'
            }`}
            style={{ backgroundColor: app.colors.accent, color: app.colors.secondary }}
          >
            Gold Highlight
          </span>
        </div>
      </div>

      {/* Colors */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#071A3A] dark:text-white">Color Palette</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {colorFields.map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-semibold mb-1">{field.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={app.colors[field.key]}
                  onChange={(e) =>
                    updateAppearance(
                      (prev) => ({
                        ...prev,
                        colors: { ...prev.colors, [field.key]: e.target.value },
                      }),
                      `Updated ${field.label}`
                    )
                  }
                  className="w-10 h-9 rounded border border-[#DCE8FB] cursor-pointer"
                />
                <input
                  type="text"
                  value={app.colors[field.key]}
                  onChange={(e) =>
                    updateAppearance(
                      (prev) => ({
                        ...prev,
                        colors: { ...prev.colors, [field.key]: e.target.value },
                      }),
                      `Updated ${field.label}`
                    )
                  }
                  className="flex-1 h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Typography & Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#071A3A] dark:text-white">Typography</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Heading Font Family</label>
              <select
                value={app.typography.headingFont}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      typography: { ...prev.typography, headingFont: e.target.value },
                    }),
                    'Updated heading font'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                {HEADING_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Body Font Family</label>
              <select
                value={app.typography.bodyFont}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      typography: { ...prev.typography, bodyFont: e.target.value },
                    }),
                    'Updated body font'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                {BODY_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Base Size</label>
                <select
                  value={app.typography.baseFontSize}
                  onChange={(e) =>
                    updateAppearance(
                      (prev) => ({
                        ...prev,
                        typography: {
                          ...prev.typography,
                          baseFontSize: e.target.value as '15px' | '16px' | '17px',
                        },
                      }),
                      'Updated font size'
                    )
                  }
                  className="w-full h-9 px-2 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                >
                  <option value="15px">15px</option>
                  <option value="16px">16px</option>
                  <option value="17px">17px</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Heading Weight</label>
                <select
                  value={app.typography.headingWeight}
                  onChange={(e) =>
                    updateAppearance(
                      (prev) => ({
                        ...prev,
                        typography: {
                          ...prev.typography,
                          headingWeight: e.target.value as '700' | '800',
                        },
                      }),
                      'Updated heading weight'
                    )
                  }
                  className="w-full h-9 px-2 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                >
                  <option value="700">Bold (700)</option>
                  <option value="800">ExtraBold (800)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Line Height</label>
                <select
                  value={app.typography.lineHeight}
                  onChange={(e) =>
                    updateAppearance(
                      (prev) => ({
                        ...prev,
                        typography: {
                          ...prev.typography,
                          lineHeight: e.target.value as '1.5' | '1.65' | '1.75',
                        },
                      }),
                      'Updated line height'
                    )
                  }
                  className="w-full h-9 px-2 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                >
                  <option value="1.5">Compact (1.5)</option>
                  <option value="1.65">Balanced (1.65)</option>
                  <option value="1.75">Airy (1.75)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#071A3A] dark:text-white">Layout & Spacing</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Card Style</label>
              <select
                value={app.layout.cardStyle}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        cardStyle: e.target.value as CmsAppearanceConfig['layout']['cardStyle'],
                      },
                    }),
                    'Updated card style'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="bordered">Bordered Clean</option>
                <option value="elevated">Soft Elevated</option>
                <option value="soft">Soft Surface</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Corner Radius</label>
              <select
                value={app.layout.borderRadius}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        borderRadius: e.target.value as CmsAppearanceConfig['layout']['borderRadius'],
                      },
                    }),
                    'Updated radius'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="rounded-xl">Medium (xl)</option>
                <option value="rounded-2xl">Large (2xl)</option>
                <option value="rounded-3xl">Extra Rounded (3xl)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Section Spacing</label>
              <select
                value={app.layout.sectionSpacing}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        sectionSpacing: e.target.value as CmsAppearanceConfig['layout']['sectionSpacing'],
                      },
                    }),
                    'Updated section spacing'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="compact">Compact</option>
                <option value="normal">Normal</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Container Width</label>
              <select
                value={app.layout.containerWidth}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        containerWidth: e.target.value as CmsAppearanceConfig['layout']['containerWidth'],
                      },
                    }),
                    'Updated container width'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="1200px">1200px</option>
                <option value="1320px">1320px (Default)</option>
                <option value="1440px">1440px Wide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Button Style</label>
              <select
                value={app.layout.buttonStyle}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        buttonStyle: e.target.value as 'pill' | 'rounded',
                      },
                    }),
                    'Updated button style'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="pill">Pill (Full Rounded)</option>
                <option value="rounded">Modern Rounded</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Default Theme</label>
              <select
                value={app.layout.defaultTheme}
                onChange={(e) =>
                  updateAppearance(
                    (prev) => ({
                      ...prev,
                      layout: {
                        ...prev.layout,
                        defaultTheme: e.target.value as 'system' | 'light' | 'dark',
                      },
                    }),
                    'Updated default theme'
                  )
                }
                className="w-full h-9 px-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="system">System Preference</option>
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Branding Assets */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Global Branding Assets & Fallback Images
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageField
            label="Favicon Image"
            value={app.branding.favicon}
            folder="Uploads"
            onChange={(url) =>
              updateAppearance(
                (prev) => ({ ...prev, branding: { ...prev.branding, favicon: url } }),
                'Updated favicon'
              )
            }
          />
          <ImageField
            label="Default Profile Photo"
            value={app.branding.profilePhoto}
            folder="Hero"
            onChange={(url) =>
              updateAppearance(
                (prev) => ({ ...prev, branding: { ...prev.branding, profilePhoto: url } }),
                'Updated profile photo'
              )
            }
          />
          <ImageField
            label="Default Article Fallback Thumbnail"
            value={app.branding.defaultArticleImage}
            folder="Articles"
            onChange={(url) =>
              updateAppearance(
                (prev) => ({ ...prev, branding: { ...prev.branding, defaultArticleImage: url } }),
                'Updated default article image'
              )
            }
          />
          <ImageField
            label="Default Page Banner Image"
            value={app.branding.pageBannerImage}
            folder="Hero"
            onChange={(url) =>
              updateAppearance(
                (prev) => ({ ...prev, branding: { ...prev.branding, pageBannerImage: url } }),
                'Updated page banner image'
              )
            }
          />
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Branding & Colors"
        message="Restore colors, typography, spacing, and default branding images to the original Salikram Timalsina design?"
        confirmLabel="Restore Defaults"
        danger={false}
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          const fresh = createInitialCmsBundle();
          await updateDraft(
            (prev) => ({ ...prev, appearance: fresh.appearance }),
            { action: 'Reset branding', module: 'Appearance', detail: 'Restored default theme tokens' }
          );
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
