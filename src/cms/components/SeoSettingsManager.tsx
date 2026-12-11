import { useCms } from '../CmsContext';
import type { CmsPage, CmsSeoSettings } from '../types';
import { ImageField } from './shared/ImageField';

export function SeoSettingsManager() {
  const { draftBundle, updateDraft } = useCms();
  const seo = draftBundle.seoSettings;

  const updateGlobalSeo = (updater: (prev: CmsSeoSettings) => CmsSeoSettings, detail: string) => {
    updateDraft(
      (prev) => ({ ...prev, seoSettings: updater(prev.seoSettings) }),
      { action: 'Updated SEO Settings', module: 'SEO Settings', detail }
    );
  };

  const updatePageSeo = (page: CmsPage, patch: Partial<CmsPage['seo']>) => {
    updateDraft(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === page.id
            ? { ...p, seo: { ...p.seo, ...patch }, updatedAt: new Date().toISOString() }
            : p
        ),
      }),
      { action: 'Updated page SEO', module: 'SEO Settings', detail: page.title }
    );
  };

  return (
    <div className="space-y-6">
      {/* Global SEO */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Global Search & Social Sharing Defaults
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Global Site Title</label>
            <input
              type="text"
              value={seo.siteTitle}
              onChange={(e) =>
                updateGlobalSeo((s) => ({ ...s, siteTitle: e.target.value }), 'Updated site title')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Canonical Base URL</label>
            <input
              type="url"
              value={seo.canonicalBaseUrl}
              onChange={(e) =>
                updateGlobalSeo((s) => ({ ...s, canonicalBaseUrl: e.target.value }), 'Updated canonical URL')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Global Meta Description</label>
          <textarea
            rows={2}
            value={seo.siteDescription}
            onChange={(e) =>
              updateGlobalSeo((s) => ({ ...s, siteDescription: e.target.value }), 'Updated meta description')
            }
            className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
          />
        </div>

        <ImageField
          label="Default Social Sharing (OG) Image"
          value={seo.defaultOgImage}
          folder="Hero"
          onChange={(url) =>
            updateGlobalSeo((s) => ({ ...s, defaultOgImage: url }), 'Updated default OG image')
          }
        />
      </div>

      {/* Per-Page SEO */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
            Per-Page SEO & Meta Controls
          </h2>
          <p className="text-xs text-[#516382] dark:text-[#96AED6]">
            Customize browser titles, meta descriptions, and social sharing previews for each route.
          </p>
        </div>

        <div className="space-y-4">
          {[...draftBundle.pages]
            .sort((a, b) => a.order - b.order)
            .map((page) => (
              <div
                key={page.id}
                className="p-4 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#071A3A] dark:text-white">
                    {page.title}
                  </span>
                  <span className="text-[11px] font-mono text-[#0878F9]">{page.slug}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={page.seo.title}
                      onChange={(e) => updatePageSeo(page, { title: e.target.value })}
                      className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Meta Description</label>
                    <input
                      type="text"
                      value={page.seo.description}
                      onChange={(e) => updatePageSeo(page, { description: e.target.value })}
                      className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
