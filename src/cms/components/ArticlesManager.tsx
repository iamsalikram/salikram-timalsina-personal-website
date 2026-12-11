import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Eye,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { useCms } from '../CmsContext';
import type { CmsArticle, PublishStatus } from '../types';
import { generateId, sanitizeRichHtml, slugify } from '../utils/sanitize';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';
import { RichTextEditor } from './shared/RichTextEditor';

interface ArticlesManagerProps {
  searchQuery: string;
}

export function ArticlesManager({ searchQuery }: ArticlesManagerProps) {
  const { draftBundle, updateDraft } = useCms();
  const [editing, setEditing] = useState<CmsArticle | null>(null);
  const [previewArticle, setPreviewArticle] = useState<CmsArticle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsArticle | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    draftBundle.articles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [draftBundle.articles]);

  const articles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...draftBundle.articles]
      .sort((a, b) => a.order - b.order)
      .filter((a) => {
        const matchStatus = statusFilter === 'all' || a.status === statusFilter;
        const matchCat = categoryFilter === 'All' || a.category === categoryFilter;
        const matchQ =
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q));
        return matchStatus && matchCat && matchQ;
      });
  }, [draftBundle.articles, searchQuery, statusFilter, categoryFilter]);

  const handleCreate = () => {
    const now = new Date().toISOString();
    const num = draftBundle.articles.length + 1;
    const defaultImg = draftBundle.appearance.branding.defaultArticleImage || '/images/blog-balanced-life.png';
    setEditing({
      id: generateId('art'),
      slug: `new-article-${num}`,
      title: '',
      subtitle: '',
      excerpt: '',
      contentHtml: '<h2>Introduction</h2><p>Write your article content here...</p>',
      body: [],
      keyTakeaways: [''],
      category: 'Lifestyle',
      tags: ['Reflection'],
      author: draftBundle.generalSettings.defaultAuthor || 'Salikram Timalsina',
      location: draftBundle.generalSettings.location || 'Kathmandu, Nepal',
      publishedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      readTime: '5 min read',
      image: defaultImg,
      imageAlt: 'Article featured image',
      featuredOnHome: false,
      order: draftBundle.articles.length,
      status: 'draft',
      seo: {
        title: '',
        description: '',
        ogImage: defaultImg,
      },
      updatedAt: now,
    });
  };

  const handleDuplicate = async (art: CmsArticle) => {
    const now = new Date().toISOString();
    const copy: CmsArticle = {
      ...art,
      id: generateId('art'),
      title: `${art.title} (Copy)`,
      slug: `${art.slug}-copy-${Date.now().toString(36).slice(-3)}`,
      status: 'draft',
      featuredOnHome: false,
      order: draftBundle.articles.length,
      updatedAt: now,
    };
    await updateDraft(
      (prev) => ({ ...prev, articles: [...prev.articles, copy] }),
      { action: 'Duplicated article', module: 'Articles', detail: art.title }
    );
  };

  const handleSave = async (item: CmsArticle) => {
    const title = item.title.trim() || 'Untitled Article';
    const rawSlug = slugify(item.slug || title) || `article-${Date.now().toString(36)}`;
    const duplicate = draftBundle.articles.some((a) => a.slug === rawSlug && a.id !== item.id);
    const finalSlug = duplicate ? `${rawSlug}-${Date.now().toString(36).slice(-3)}` : rawSlug;

    const cleanHtml = sanitizeRichHtml(item.contentHtml);
    const plainBody =
      typeof DOMParser !== 'undefined'
        ? Array.from(
            new DOMParser().parseFromString(cleanHtml, 'text/html').body.querySelectorAll('p, blockquote')
          )
            .map((el) => el.textContent?.trim() || '')
            .filter(Boolean)
        : item.body;

    const prepared: CmsArticle = {
      ...item,
      title,
      slug: finalSlug,
      contentHtml: cleanHtml,
      body: plainBody.length > 0 ? plainBody : [item.excerpt || title],
      keyTakeaways: item.keyTakeaways.map((k) => k.trim()).filter(Boolean),
      tags: item.tags.map((t) => t.trim()).filter(Boolean),
      seo: {
        title: item.seo.title.trim() || `${title} — ${draftBundle.generalSettings.siteName}`,
        description: item.seo.description.trim() || item.excerpt.trim(),
        ogImage: item.seo.ogImage || item.image,
      },
      updatedAt: new Date().toISOString(),
    };

    const exists = draftBundle.articles.some((a) => a.id === prepared.id);
    await updateDraft(
      (prev) => ({
        ...prev,
        articles: exists
          ? prev.articles.map((a) => (a.id === prepared.id ? prepared : a))
          : [...prev.articles, prepared],
      }),
      {
        action: exists ? 'Updated article' : 'Created article',
        module: 'Articles',
        detail: `${prepared.title} (${prepared.status})`,
      }
    );
    setEditing(null);
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const sorted = [...draftBundle.articles].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((a) => a.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    const reindexed = sorted.map((a, i) => ({ ...a, order: i }));
    await updateDraft(
      (prev) => ({ ...prev, articles: reindexed }),
      { action: 'Reordered articles', module: 'Articles', detail: sorted[target].title }
    );
  };

  const toggleStatus = async (art: CmsArticle) => {
    const next: PublishStatus = art.status === 'published' ? 'draft' : 'published';
    await updateDraft(
      (prev) => ({
        ...prev,
        articles: prev.articles.map((a) =>
          a.id === art.id ? { ...a, status: next, updatedAt: new Date().toISOString() } : a
        ),
      }),
      { action: `Marked article ${next}`, module: 'Articles', detail: art.title }
    );
  };

  const toggleFeatured = async (art: CmsArticle) => {
    await updateDraft(
      (prev) => ({
        ...prev,
        articles: prev.articles.map((a) =>
          a.id === art.id ? { ...a, featuredOnHome: !a.featuredOnHome } : a
        ),
      }),
      { action: 'Toggled article featured state', module: 'Articles', detail: art.title }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0A1A36] p-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562]">
        <div className="flex flex-wrap items-center gap-2">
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
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="h-8 px-2.5 rounded-lg bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold text-[#071A3A] dark:text-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </button>
      </div>

      {/* Articles List */}
      <div className="space-y-3">
        {articles.length === 0 ? (
          <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center text-sm text-[#516382] dark:text-[#96AED6]">
            No articles match the current filters.
          </div>
        ) : (
          articles.map((art, index) => (
            <div
              key={art.id}
              className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-24 h-16 rounded-xl overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D] shrink-0">
                  <SafeImage
                    src={art.image}
                    alt={art.imageAlt || art.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
                      {art.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                        art.status === 'published'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {art.status}
                    </span>
                    {art.featuredOnHome && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#FFF8E6] text-[#9A6E00] dark:bg-[#2A2008] dark:text-[#FFB900]">
                        <Star className="w-2.5 h-2.5 fill-current" /> Featured
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#071A3A] dark:text-white truncate">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[#516382] dark:text-[#96AED6] truncate">
                    /{art.slug} · {art.publishedAt} · {art.readTime} · {art.author}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(art.id, -1)}
                  disabled={index === 0}
                  aria-label={`Move ${art.title} up`}
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(art.id, 1)}
                  disabled={index === articles.length - 1}
                  aria-label={`Move ${art.title} down`}
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleFeatured(art)}
                  title="Toggle Homepage Featured"
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                    art.featuredOnHome
                      ? 'border-[#FFB900] bg-[#FFF8E6] dark:bg-[#2A2008] text-[#B88000] dark:text-[#FFB900]'
                      : 'border-[#DCE8FB] dark:border-[#1E3A6E] text-[#516382]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${art.featuredOnHome ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleStatus(art)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold cursor-pointer hover:border-[#0878F9]"
                >
                  {art.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewArticle(art)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F1F7FF] dark:bg-[#0D2145] text-xs font-semibold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...art })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(art)}
                  aria-label={`Duplicate ${art.title}`}
                  className="w-8 h-8 rounded-lg border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center cursor-pointer hover:border-[#0878F9]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(art)}
                  aria-label={`Delete ${art.title}`}
                  className="w-8 h-8 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Article Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#071A3A] dark:text-white">
                {draftBundle.articles.some((a) => a.id === editing.id) ? 'Edit Article' : 'Create New Article'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-[#122952] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Article Title *</label>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setEditing({
                        ...editing,
                        title,
                        slug:
                          editing.slug.startsWith('new-article-') || !editing.slug
                            ? slugify(title)
                            : editing.slug,
                      });
                    }}
                    placeholder="Enter compelling article title"
                    className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    placeholder="my-article-slug"
                    className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subtitle (Optional)</label>
                <input
                  type="text"
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  placeholder="Supporting subheading shown beneath the title"
                  className="w-full h-10 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Summary / Excerpt</label>
                <textarea
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="Brief 1-2 sentence summary displayed on cards and search results..."
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageField
                  label="Featured Image / Thumbnail"
                  value={editing.image}
                  folder="Articles"
                  onChange={(url, alt) =>
                    setEditing({ ...editing, image: url, imageAlt: alt || editing.imageAlt })
                  }
                />
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Image Alt Text</label>
                    <input
                      type="text"
                      value={editing.imageAlt}
                      onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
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
                      <label className="block text-xs font-semibold mb-1">Reading Time</label>
                      <input
                        type="text"
                        value={editing.readTime}
                        onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                        placeholder="5 min read"
                        className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Author</label>
                  <input
                    type="text"
                    value={editing.author}
                    onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Publication Date</label>
                  <input
                    type="text"
                    value={editing.publishedAt}
                    onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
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
                  <label className="block text-xs font-semibold mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={editing.tags.join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        tags: e.target.value.split(',').map((s) => s.trim()),
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Article Content (Rich Text Editor: H1–H6, Formatting, Lists, Links, Images, Quotes, Tables)
                </label>
                <RichTextEditor
                  value={editing.contentHtml}
                  onChange={(html) => setEditing({ ...editing, contentHtml: html })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Key Takeaways (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editing.keyTakeaways.join('\n')}
                  onChange={(e) =>
                    setEditing({ ...editing, keyTakeaways: e.target.value.split('\n') })
                  }
                  className="w-full p-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9]">
                  Article SEO & Visibility
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={editing.seo.title}
                      onChange={(e) =>
                        setEditing({ ...editing, seo: { ...editing.seo, title: e.target.value } })
                      }
                      className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Publish Status</label>
                    <select
                      value={editing.status}
                      onChange={(e) =>
                        setEditing({ ...editing, status: e.target.value as PublishStatus })
                      }
                      className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={editing.seo.description}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo, description: e.target.value },
                      })
                    }
                    className="w-full p-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featuredOnHome}
                    onChange={(e) => setEditing({ ...editing, featuredOnHome: e.target.checked })}
                    className="rounded border-[#DCE8FB] text-[#0878F9]"
                  />
                  <span>Feature on Homepage Articles Grid</span>
                </label>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPreviewArticle(editing)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0E2247] text-xs font-semibold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-[#0878F9]" />
                <span>Preview Article</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSave({ ...editing, status: 'draft' })}
                  className="px-4 py-2 rounded-lg bg-[#EAF3FF] dark:bg-[#132B57] text-[#0878F9] dark:text-[#63AAFF] text-xs font-bold cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSave({ ...editing, status: 'published' })}
                  className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
                >
                  Save & Publish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Article Preview Modal */}
      {previewArticle && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#00132F]/80 backdrop-blur-sm"
          onClick={() => setPreviewArticle(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0878F9]">
                Article Preview ({previewArticle.status})
              </span>
              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="w-8 h-8 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-[#122952] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase text-[#0878F9]">
                  {previewArticle.category} · {previewArticle.readTime}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071A3A] dark:text-white">
                  {previewArticle.title || 'Untitled Article'}
                </h2>
                {previewArticle.subtitle && (
                  <p className="text-base text-[#516382] dark:text-[#A5BBE0]">
                    {previewArticle.subtitle}
                  </p>
                )}
              </div>
              {previewArticle.image && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#EAF2FE]">
                  <SafeImage
                    src={previewArticle.image}
                    alt={previewArticle.imageAlt || previewArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div
                className="cms-rich-content text-[#172B4D] dark:text-[#D1E0FA]"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(previewArticle.contentHtml) }}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Delete "${deleteTarget?.title}" permanently from CMS drafts? Remember to click Publish Changes to update the live view.`}
        confirmLabel="Delete Article"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await updateDraft(
            (prev) => ({
              ...prev,
              articles: prev.articles.filter((a) => a.id !== deleteTarget.id),
            }),
            { action: 'Deleted article', module: 'Articles', detail: deleteTarget.title }
          );
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
