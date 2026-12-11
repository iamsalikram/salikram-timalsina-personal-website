import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, LayoutTemplate } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCms } from '../CmsContext';
import type { CmsHomeConfig } from '../types';
import type { AdminModuleId } from './AdminLayout';
import { ImageField } from './shared/ImageField';

interface HomePageEditorProps {
  onNavigateModule: (id: AdminModuleId) => void;
}

export function HomePageEditor({ onNavigateModule }: HomePageEditorProps) {
  const { draftBundle, updateDraft, setPreviewMode } = useCms();
  const navigate = useNavigate();

  const [tab, setTab] = useState<
    'hero' | 'explore' | 'articles' | 'videos' | 'gallery' | 'documents' | 'social' | 'about-contact'
  >('hero');

  const home = draftBundle.homeConfig;
  const about = draftBundle.aboutContent;
  const contact = draftBundle.contactContent;

  const updateHome = (updater: (prev: CmsHomeConfig) => CmsHomeConfig, detail: string) => {
    updateDraft(
      (prev) => ({
        ...prev,
        homeConfig: updater(prev.homeConfig),
      }),
      { action: 'Updated Homepage', module: 'Homepage Editor', detail }
    );
  };

  const toggleFeaturedId = (
    sectionKey: 'articlesSection' | 'videosSection' | 'gallerySection' | 'documentsSection' | 'socialSection',
    id: string
  ) => {
    updateHome((h) => {
      const current = h[sectionKey].featuredIds;
      const exists = current.includes(id);
      const next = exists ? current.filter((x) => x !== id) : [...current, id];
      return {
        ...h,
        [sectionKey]: { ...h[sectionKey], featuredIds: next },
      };
    }, `Toggled featured item in ${sectionKey}`);
  };

  const moveFeaturedId = (
    sectionKey: 'articlesSection' | 'videosSection' | 'gallerySection' | 'documentsSection',
    id: string,
    dir: -1 | 1
  ) => {
    updateHome((h) => {
      const list = [...h[sectionKey].featuredIds];
      const idx = list.indexOf(id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= list.length) return h;
      const [item] = list.splice(idx, 1);
      list.splice(target, 0, item);
      return {
        ...h,
        [sectionKey]: { ...h[sectionKey], featuredIds: list },
      };
    }, `Reordered featured item in ${sectionKey}`);
  };

  return (
    <div className="space-y-5">
      {/* Top Tabs & Preview */}
      <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'hero', label: 'Hero Section' },
            { id: 'explore', label: 'Explore Pillars' },
            { id: 'articles', label: 'Latest Articles' },
            { id: 'videos', label: 'Latest Videos' },
            { id: 'gallery', label: 'Latest Gallery' },
            { id: 'documents', label: 'Latest Documents' },
            { id: 'social', label: 'Social Showcase' },
            { id: 'about-contact', label: 'About & Contact Copy' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0878F9] text-white'
                  : 'bg-[#F1F7FF] dark:bg-[#0E2247] text-[#172B4D] dark:text-[#AFC4E6]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateModule('page-builder')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] text-xs font-semibold cursor-pointer"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>Extra Custom Sections</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviewMode(true);
              navigate('/?preview=draft');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Homepage</span>
          </button>
        </div>
      </div>

      {/* HERO TAB */}
      {tab === 'hero' && (
        <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#071A3A] dark:text-white">
              Homepage Hero Section
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={home.hero.visible}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, visible: e.target.checked } }), 'Hero visibility')
                }
              />
              <span>Show Hero Section</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Greeting</label>
              <input
                type="text"
                value={home.hero.greeting}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, greeting: e.target.value } }), 'Greeting')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Main Heading / Name</label>
              <input
                type="text"
                value={home.hero.mainHeading}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, hero: { ...h.hero, mainHeading: e.target.value, name: e.target.value } }),
                    'Main heading'
                  )
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Professional Tagline</label>
              <input
                type="text"
                value={home.hero.tagline}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, tagline: e.target.value } }), 'Tagline')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Hero Quote</label>
              <input
                type="text"
                value={home.hero.quote}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, quote: e.target.value } }), 'Hero quote')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Script Line 1</label>
                <input
                  type="text"
                  value={home.hero.rightScriptTop}
                  onChange={(e) =>
                    updateHome((h) => ({ ...h, hero: { ...h.hero, rightScriptTop: e.target.value } }), 'Script top')
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Script Line 2</label>
                <input
                  type="text"
                  value={home.hero.rightScriptBottom}
                  onChange={(e) =>
                    updateHome((h) => ({ ...h, hero: { ...h.hero, rightScriptBottom: e.target.value } }), 'Script bottom')
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Introduction Paragraph</label>
            <textarea
              rows={2}
              value={home.hero.intro}
              onChange={(e) =>
                updateHome((h) => ({ ...h, hero: { ...h.hero, intro: e.target.value } }), 'Hero intro')
              }
              className="w-full p-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageField
              label="Personal Hero Photo"
              value={home.hero.personalPhoto}
              folder="Personal"
              onChange={(url, alt) =>
                updateHome(
                  (h) => ({
                    ...h,
                    hero: {
                      ...h.hero,
                      personalPhoto: url,
                      personalPhotoAlt: alt || h.hero.personalPhotoAlt,
                    },
                  }),
                  'Hero personal photo'
                )
              }
            />
            <ImageField
              label="Hero Background / Decorative Image"
              value={home.hero.backgroundImage || home.hero.decorativePineImage}
              folder="Branding"
              onChange={(url) =>
                updateHome(
                  (h) => ({
                    ...h,
                    hero: { ...h.hero, backgroundImage: url, decorativePineImage: url || h.hero.decorativePineImage },
                  }),
                  'Hero background'
                )
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Button Label</label>
              <input
                type="text"
                value={home.hero.primaryButtonLabel}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, primaryButtonLabel: e.target.value } }), 'Primary CTA')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Destination</label>
              <input
                type="text"
                value={home.hero.primaryButtonUrl}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, primaryButtonUrl: e.target.value } }), 'Primary URL')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Button Label</label>
              <input
                type="text"
                value={home.hero.secondaryButtonLabel}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, hero: { ...h.hero, secondaryButtonLabel: e.target.value } }), 'Secondary CTA')
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Action</label>
              <select
                value={home.hero.secondaryButtonAction}
                onChange={(e) =>
                  updateHome(
                    (h) => ({
                      ...h,
                      hero: {
                        ...h.hero,
                        secondaryButtonAction: e.target.value as 'watch-modal' | 'link',
                      },
                    }),
                    'Secondary action'
                  )
                }
                className="w-full h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="watch-modal">Open Watch Intro Modal</option>
                <option value="link">Navigate to URL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
            <div>
              <label className="block text-xs font-semibold mb-1">Text Alignment</label>
              <select
                value={home.hero.textAlignment}
                onChange={(e) =>
                  updateHome(
                    (h) => ({
                      ...h,
                      hero: { ...h.hero, textAlignment: e.target.value as 'left' | 'center' | 'right' },
                    }),
                    'Hero text alignment'
                  )
                }
                className="w-full h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Image Position</label>
              <select
                value={home.hero.imagePosition}
                onChange={(e) =>
                  updateHome(
                    (h) => ({
                      ...h,
                      hero: { ...h.hero, imagePosition: e.target.value as 'right' | 'left' },
                    }),
                    'Hero image position'
                  )
                }
                className="w-full h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="right">Right Column</option>
                <option value="left">Left Column</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Section Layout</label>
              <select
                value={home.hero.layout}
                onChange={(e) =>
                  updateHome(
                    (h) => ({
                      ...h,
                      hero: { ...h.hero, layout: e.target.value as 'split' | 'centered' },
                    }),
                    'Hero layout'
                  )
                }
                className="w-full h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
              >
                <option value="split">Split Hero + Portrait</option>
                <option value="centered">Centered Stacked</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* EXPLORE PILLARS TAB */}
      {tab === 'explore' && (
        <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Explore My World Pillars</h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={home.exploreWorld.visible}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, exploreWorld: { ...h.exploreWorld, visible: e.target.checked } }),
                    'Explore World visibility'
                  )
                }
              />
              <span>Visible</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Section Heading</label>
              <input
                type="text"
                value={home.exploreWorld.heading}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, exploreWorld: { ...h.exploreWorld, heading: e.target.value } }),
                    'Explore heading'
                  )
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Slogan</label>
              <input
                type="text"
                value={home.exploreWorld.slogan}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, exploreWorld: { ...h.exploreWorld, slogan: e.target.value } }),
                    'Explore slogan'
                  )
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {home.exploreWorld.pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="p-3.5 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] space-y-2.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pillar.label}
                    onChange={(e) =>
                      updateHome(
                        (h) => ({
                          ...h,
                          exploreWorld: {
                            ...h.exploreWorld,
                            pillars: h.exploreWorld.pillars.map((p) =>
                              p.id === pillar.id ? { ...p, label: e.target.value } : p
                            ),
                          },
                        }),
                        `Pillar ${pillar.label}`
                      )
                    }
                    className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={pillar.subtitle}
                    onChange={(e) =>
                      updateHome(
                        (h) => ({
                          ...h,
                          exploreWorld: {
                            ...h.exploreWorld,
                            pillars: h.exploreWorld.pillars.map((p) =>
                              p.id === pillar.id ? { ...p, subtitle: e.target.value } : p
                            ),
                          },
                        }),
                        `Pillar subtitle`
                      )
                    }
                    className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <ImageField
                  label={`${pillar.label} Card Background`}
                  value={pillar.image}
                  allowClear={false}
                  onChange={(url) =>
                    updateHome(
                      (h) => ({
                        ...h,
                        exploreWorld: {
                          ...h.exploreWorld,
                          pillars: h.exploreWorld.pillars.map((p) =>
                            p.id === pillar.id ? { ...p, image: url } : p
                          ),
                        },
                      }),
                      `Pillar image`
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ARTICLES / VIDEOS / GALLERY / DOCUMENTS SHOWCASE TABS */}
      {(tab === 'articles' || tab === 'videos' || tab === 'gallery' || tab === 'documents') && (
        <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-5">
          {(() => {
            const keyMap = {
              articles: 'articlesSection',
              videos: 'videosSection',
              gallery: 'gallerySection',
              documents: 'documentsSection',
            } as const;
            const secKey = keyMap[tab];
            const secCfg = home[secKey];
            const items =
              tab === 'articles'
                ? draftBundle.articles.map((a) => ({ id: a.id, title: a.title, sub: a.category }))
                : tab === 'videos'
                  ? draftBundle.videos.map((v) => ({ id: v.id, title: v.title, sub: v.category }))
                  : tab === 'gallery'
                    ? draftBundle.gallery.map((g) => ({ id: g.id, title: g.title, sub: g.location }))
                    : draftBundle.documents.map((d) => ({ id: d.id, title: d.title, sub: d.format }));

            return (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold capitalize">
                    Homepage {tab} Section
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={secCfg.visible}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({ ...h, [secKey]: { ...h[secKey], visible: e.target.checked } }),
                          `Toggled ${tab} section visibility`
                        )
                      }
                    />
                    <span>Show Section</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Section Heading</label>
                    <input
                      type="text"
                      value={secCfg.heading}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({ ...h, [secKey]: { ...h[secKey], heading: e.target.value } }),
                          `Updated ${tab} heading`
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">View All Link Label</label>
                    <input
                      type="text"
                      value={secCfg.linkLabel}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({ ...h, [secKey]: { ...h[secKey], linkLabel: e.target.value } }),
                          `Updated ${tab} link label`
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Max Displayed Items</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={secCfg.maxItems}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({
                            ...h,
                            [secKey]: { ...h[secKey], maxItems: Number(e.target.value) || 3 },
                          }),
                          `Updated ${tab} count`
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                    />
                  </div>
                </div>

                {'description' in secCfg && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Section Description (optional)
                    </label>
                    <input
                      type="text"
                      value={secCfg.description}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({ ...h, [secKey]: { ...h[secKey], description: e.target.value } }),
                          `Updated ${tab} description`
                        )
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                    />
                  </div>
                )}

                {'layout' in secCfg && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Section Layout</label>
                    <select
                      value={secCfg.layout}
                      onChange={(e) =>
                        updateHome(
                          (h) => ({ ...h, [secKey]: { ...h[secKey], layout: e.target.value } }),
                          `Updated ${tab} layout`
                        )
                      }
                      className="h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
                    >
                      {tab === 'articles' && (
                        <>
                          <option value="grid-4">4-Column Grid</option>
                          <option value="grid-3">3-Column Grid</option>
                          <option value="grid-2">2-Column Grid</option>
                        </>
                      )}
                      {tab === 'videos' && (
                        <>
                          <option value="grid-3">3-Column Grid</option>
                          <option value="grid-2">2-Column Grid</option>
                        </>
                      )}
                      {tab === 'gallery' && (
                        <>
                          <option value="bento">Bento Mosaic</option>
                          <option value="grid-3">3-Column Grid</option>
                          <option value="grid-4">4-Column Grid</option>
                        </>
                      )}
                    </select>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#516382]">
                    Select &amp; Reorder Featured Items on Homepage
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((item) => {
                      const selected = secCfg.featuredIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                            selected
                              ? 'border-[#0878F9] bg-[#EAF3FF]/50 dark:bg-[#10264D]'
                              : 'border-[#DCE8FB] dark:border-[#1E3A6E]'
                          }`}
                        >
                          <label className="flex items-center gap-2 text-xs cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleFeaturedId(secKey, item.id)}
                            />
                            <span className="font-semibold truncate">{item.title}</span>
                          </label>
                          {selected && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveFeaturedId(secKey, item.id, -1)}
                                className="w-6 h-6 rounded bg-white dark:bg-[#0A1A36] flex items-center justify-center cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveFeaturedId(secKey, item.id, 1)}
                                className="w-6 h-6 rounded bg-white dark:bg-[#0A1A36] flex items-center justify-center cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* SOCIAL SHOWCASE TAB */}
      {tab === 'social' && (
        <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Homepage Social Media Showcase &amp; Highlights</h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={home.socialSection.visible}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, socialSection: { ...h.socialSection, visible: e.target.checked } }),
                    'Social showcase visibility'
                  )
                }
              />
              <span>Show Social Panel</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Social Panel Heading</label>
              <input
                type="text"
                value={home.socialSection.heading}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, socialSection: { ...h.socialSection, heading: e.target.value } }),
                    'Social heading'
                  )
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Latest Highlights Heading</label>
              <input
                type="text"
                value={home.highlightsSection.heading}
                onChange={(e) =>
                  updateHome(
                    (h) => ({ ...h, highlightsSection: { ...h.highlightsSection, heading: e.target.value } }),
                    'Highlights heading'
                  )
                }
                className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
          </div>
          <p className="text-xs text-[#516382] dark:text-[#96AED6]">
            To add, edit, reorder, or attach official embed URLs for Facebook, Instagram, TikTok, or
            YouTube, open the{' '}
            <button
              type="button"
              onClick={() => onNavigateModule('social')}
              className="text-[#0878F9] font-semibold underline cursor-pointer"
            >
              Social Media Manager
            </button>
            .
          </p>
        </div>
      )}

      {/* ABOUT & CONTACT COPY TAB */}
      {tab === 'about-contact' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
            <h3 className="text-sm font-extrabold">About Page Content</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Who Am I Heading</label>
                <input
                  type="text"
                  value={about.whoAmIHeading}
                  onChange={(e) =>
                    updateDraft(
                      (p) => ({ ...p, aboutContent: { ...p.aboutContent, whoAmIHeading: e.target.value } }),
                      { action: 'Edited About content', module: 'About Page', detail: 'Who Am I heading' }
                    )
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">What I Do Heading</label>
                <input
                  type="text"
                  value={about.whatIDoHeading}
                  onChange={(e) =>
                    updateDraft(
                      (p) => ({ ...p, aboutContent: { ...p.aboutContent, whatIDoHeading: e.target.value } }),
                      { action: 'Edited About content', module: 'About Page', detail: 'What I Do heading' }
                    )
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Intro Paragraph 1</label>
              <textarea
                rows={2}
                value={about.whoAmIParagraph1}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    aboutContent: { ...p.aboutContent, whoAmIParagraph1: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Intro Paragraph 2</label>
              <textarea
                rows={2}
                value={about.whoAmIParagraph2}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    aboutContent: { ...p.aboutContent, whoAmIParagraph2: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
              />
            </div>
            <ImageField
              label="About Page Portrait Photo"
              value={about.portraitImage}
              folder="Personal"
              onChange={(url, alt) =>
                updateDraft((p) => ({
                  ...p,
                  aboutContent: {
                    ...p.aboutContent,
                    portraitImage: url,
                    portraitImageAlt: alt || p.aboutContent.portraitImageAlt,
                  },
                }))
              }
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
            <h3 className="text-sm font-extrabold">Contact Page Labels</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Form Heading</label>
                <input
                  type="text"
                  value={contact.formHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contactContent: { ...p.contactContent, formHeading: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Submit Button Text</label>
                <input
                  type="text"
                  value={contact.submitLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contactContent: { ...p.contactContent, submitLabel: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Contact Info Heading</label>
                <input
                  type="text"
                  value={contact.infoHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contactContent: { ...p.contactContent, infoHeading: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
