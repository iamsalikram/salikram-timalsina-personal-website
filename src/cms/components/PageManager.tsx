import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  LayoutTemplate,
  Plus,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCms } from '../CmsContext';
import type { CmsPage, PageStatus } from '../types';
import { generateId, slugify } from '../utils/sanitize';
import type { AdminModuleId } from './AdminLayout';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

interface PageManagerProps {
  searchQuery: string;
  onOpenBuilder: (pageId: string) => void;
  onNavigateModule: (id: AdminModuleId) => void;
}

export function PageManager({ searchQuery, onOpenBuilder, onNavigateModule }: PageManagerProps) {
  const { draftBundle, updateDraft, setPreviewMode } = useCms();
  const navigate = useNavigate();

  const [editingPage, setEditingPage] = useState<CmsPage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPage | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | PageStatus>('all');

  const pages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...draftBundle.pages]
      .sort((a, b) => a.order - b.order)
      .filter((p) => {
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
        const matchesQuery =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      });
  }, [draftBundle.pages, searchQuery, statusFilter]);

  const handleCreatePage = () => {
    const now = new Date().toISOString();
    const num = draftBundle.pages.length + 1;
    const newPage: CmsPage = {
      id: generateId('page'),
      title: `New Page ${num}`,
      slug: `/new-page-${num}`,
      description: 'Custom website page created in the CMS.',
      featuredImage: draftBundle.appearance.branding.pageBannerImage,
      status: 'draft',
      order: draftBundle.pages.length,
      isSystemPage: false,
      hero: {
        title: `New Page ${num}`,
        subtitle: draftBundle.generalSettings.tagline,
        quote: 'Crafted with purpose and clarity.',
        image: draftBundle.appearance.branding.pageBannerImage,
        imageAlt: `New Page ${num} banner`,
        textAlign: 'left',
        imagePosition: 'right',
      },
      sections: [
        {
          id: generateId('sec'),
          type: 'text',
          label: 'Introduction Section',
          visible: true,
          order: 0,
          eyebrow: 'Overview',
          heading: `Welcome to New Page ${num}`,
          headingLevel: 'h2',
          headingColor: '',
          headingSize: '2xl',
          headingWeight: 'bold',
          textBlocks: [
            {
              id: generateId('tb'),
              kind: 'paragraph',
              text: 'Edit this page in the Visual Page Builder to add headings, subheadings, paragraphs, images, and content blocks.',
              fontSize: 'base',
              fontWeight: 'normal',
              color: '',
              alignment: 'left',
              lineSpacing: 'relaxed',
            },
          ],
          images: [],
          buttons: [],
          links: [],
          style: {
            background: 'white',
            customBackgroundColor: '#FFFFFF',
            textAlign: 'left',
            imagePosition: 'right',
            padding: 'normal',
            layout: '1-col',
          },
        },
      ],
      seo: {
        title: `New Page ${num} — ${draftBundle.generalSettings.siteName}`,
        description: 'Custom page description.',
        ogImage: draftBundle.appearance.branding.pageBannerImage,
      },
      updatedAt: now,
    };
    setEditingPage(newPage);
  };

  const handleSavePage = async (pageToSave: CmsPage) => {
    let normalizedSlug = pageToSave.slug.trim();
    if (!normalizedSlug.startsWith('/')) {
      normalizedSlug = `/${slugify(normalizedSlug) || 'page'}`;
    } else if (normalizedSlug !== '/') {
      normalizedSlug = `/${slugify(normalizedSlug.slice(1)) || 'page'}`;
    }

    const cleanPage: CmsPage = {
      ...pageToSave,
      slug: normalizedSlug,
      updatedAt: new Date().toISOString(),
      publishedAt:
        pageToSave.status === 'published'
          ? pageToSave.publishedAt || new Date().toISOString()
          : pageToSave.publishedAt,
    };

    const exists = draftBundle.pages.some((p) => p.id === cleanPage.id);
    await updateDraft(
      (prev) => ({
        ...prev,
        pages: exists
          ? prev.pages.map((p) => (p.id === cleanPage.id ? cleanPage : p))
          : [...prev.pages, cleanPage],
      }),
      {
        action: exists ? 'Updated page settings' : 'Created new page',
        module: 'Page Management',
        detail: `${cleanPage.title} (${cleanPage.slug})`,
      }
    );
    setEditingPage(null);
  };

  const handleDuplicate = async (page: CmsPage) => {
    const now = new Date().toISOString();
    const copy: CmsPage = {
      ...page,
      id: generateId('page'),
      systemKey: undefined,
      isSystemPage: false,
      title: `${page.title} (Copy)`,
      slug: page.slug === '/' ? '/home-copy' : `${page.slug}-copy`,
      status: 'draft',
      order: draftBundle.pages.length,
      updatedAt: now,
      publishedAt: undefined,
    };
    await updateDraft(
      (prev) => ({ ...prev, pages: [...prev.pages, copy] }),
      { action: 'Duplicated page', module: 'Page Management', detail: copy.title }
    );
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const sorted = [...draftBundle.pages].sort((a, b) => a.order - b.order);
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reordered = sorted.map((p, idx) => ({ ...p, order: idx }));
    await updateDraft(
      (prev) => ({ ...prev, pages: reordered }),
      { action: 'Reordered pages', module: 'Page Management', detail: temp.title }
    );
  };

  const handleToggleStatus = async (page: CmsPage) => {
    const nextStatus: PageStatus = page.status === 'published' ? 'draft' : 'published';
    await updateDraft(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === page.id ? { ...p, status: nextStatus, updatedAt: new Date().toISOString() } : p
        ),
      }),
      {
        action: nextStatus === 'published' ? 'Published page' : 'Unpublished page to draft',
        module: 'Page Management',
        detail: page.title,
      }
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await updateDraft(
      (prev) => ({
        ...prev,
        pages: prev.pages.filter((p) => p.id !== deleteTarget.id),
      }),
      {
        action: 'Deleted page',
        module: 'Page Management',
        detail: `${deleteTarget.title} (${deleteTarget.slug})`,
      }
    );
    setDeleteTarget(null);
  };

  const handlePreviewPage = (page: CmsPage) => {
    setPreviewMode(true);
    navigate(`${page.slug}?preview=draft`);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'published', 'draft', 'hidden'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0878F9] text-white'
                  : 'bg-[#F1F7FF] dark:bg-[#0E2247] text-[#172B4D] dark:text-[#AFC4E6]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCreatePage}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Page</span>
        </button>
      </div>

      {/* Pages Table */}
      <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6EFFC] dark:border-[#193360] bg-[#F7FAFF] dark:bg-[#07152E] text-[11px] font-bold uppercase tracking-wider text-[#516382] dark:text-[#96AED6]">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Page Title &amp; Slug</th>
                <th className="py-3 px-4">Sections</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF3FD] dark:divide-[#162F59] text-xs sm:text-sm">
              {pages.map((page, idx) => (
                <tr key={page.id} className="hover:bg-[#F8FBFF] dark:hover:bg-[#0D2145]/60">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${page.title} up`}
                        className="w-7 h-7 rounded-md bg-[#F1F7FF] dark:bg-[#10264D] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === pages.length - 1}
                        aria-label={`Move ${page.title} down`}
                        className="w-7 h-7 rounded-md bg-[#F1F7FF] dark:bg-[#10264D] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#071A3A] dark:text-white flex items-center gap-2">
                      <span>{page.title}</span>
                      {page.isSystemPage && (
                        <span className="text-[10px] font-semibold text-[#516382] dark:text-[#96AED6]">
                          · Core
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#0878F9] dark:text-[#63AAFF]">
                      {page.slug}
                    </p>
                  </td>
                  <td className="py-3 px-4 tabular-nums text-xs text-[#516382] dark:text-[#96AED6]">
                    {page.sections.length} custom
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(page)}
                      className={`inline-flex items-center gap-1 text-xs font-bold capitalize cursor-pointer ${
                        page.status === 'published'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : page.status === 'hidden'
                            ? 'text-slate-500'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {page.status === 'hidden' ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>{page.status}</span>
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#516382] dark:text-[#96AED6] tabular-nums whitespace-nowrap">
                    {new Date(page.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {page.systemKey === 'home' && (
                        <button
                          type="button"
                          onClick={() => onNavigateModule('home-editor')}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] text-xs font-semibold hover:bg-[#0878F9] hover:text-white dark:hover:text-white cursor-pointer"
                        >
                          Home Editor
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenBuilder(page.id)}
                        title="Open Visual Page Builder"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F1F7FF] dark:bg-[#10264D] text-[#071A3A] dark:text-white hover:bg-[#0878F9] hover:text-white text-xs font-semibold cursor-pointer"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        <span>Builder</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPage(page)}
                        title="Edit Page Settings"
                        className="w-8 h-8 rounded-lg bg-[#F1F7FF] dark:bg-[#10264D] text-[#071A3A] dark:text-white hover:text-[#0878F9] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePreviewPage(page)}
                        title="Preview Page"
                        className="w-8 h-8 rounded-lg bg-[#F1F7FF] dark:bg-[#10264D] text-[#071A3A] dark:text-white hover:text-[#0878F9] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(page)}
                        title="Duplicate Page"
                        className="w-8 h-8 rounded-lg bg-[#F1F7FF] dark:bg-[#10264D] text-[#071A3A] dark:text-white hover:text-[#0878F9] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(page)}
                        title="Delete Page"
                        className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Page Editor Modal */}
      {editingPage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
          onClick={() => setEditingPage(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#071A3A] dark:text-white">
                Edit Page: {editingPage.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="text-xs font-semibold text-[#516382] hover:text-[#0878F9] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Page Title</label>
                  <input
                    type="text"
                    value={editingPage.title}
                    onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={editingPage.slug}
                    disabled={editingPage.systemKey === 'home'}
                    onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm font-mono disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Page Description</label>
                <textarea
                  rows={2}
                  value={editingPage.description}
                  onChange={(e) => setEditingPage({ ...editingPage, description: e.target.value })}
                  className="w-full p-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={editingPage.status}
                    onChange={(e) =>
                      setEditingPage({ ...editingPage, status: e.target.value as PageStatus })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Heading</label>
                  <input
                    type="text"
                    value={editingPage.hero.title}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        hero: { ...editingPage.hero, title: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Subtitle</label>
                  <input
                    type="text"
                    value={editingPage.hero.subtitle}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        hero: { ...editingPage.hero, subtitle: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Hero Quote</label>
                  <input
                    type="text"
                    value={editingPage.hero.quote}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        hero: { ...editingPage.hero, quote: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
              </div>

              <ImageField
                label="Hero & Featured Image"
                value={editingPage.hero.image}
                folder="Heroes"
                onChange={(url, alt) =>
                  setEditingPage({
                    ...editingPage,
                    featuredImage: url,
                    hero: {
                      ...editingPage.hero,
                      image: url,
                      imageAlt: alt || editingPage.hero.imageAlt,
                    },
                  })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={editingPage.seo.title}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        seo: { ...editingPage.seo, title: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Description</label>
                  <input
                    type="text"
                    value={editingPage.seo.description}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        seo: { ...editingPage.seo, description: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSavePage(editingPage)}
                className="px-5 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
              >
                Save Page Draft
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Page"
        message={
          deleteTarget?.isSystemPage
            ? `"${deleteTarget.title}" is a core website page (${deleteTarget.slug}). Deleting it may disable that route until recreated. Are you sure?`
            : `Are you sure you want to permanently delete "${deleteTarget?.title}"?`
        }
        confirmLabel="Delete Page"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
