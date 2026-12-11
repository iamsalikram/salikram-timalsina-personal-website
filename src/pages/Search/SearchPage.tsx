import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, FileText, Image as ImageIcon, Search, Video } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';

type ScopeTab = 'all' | 'articles' | 'videos' | 'gallery' | 'documents';

export function SearchPage() {
  const { publicBundle, isPreviewMode } = useCms();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [scope, setScope] = useState<ScopeTab>('all');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    const articles = publicBundle.articles.filter(
      (a) =>
        (a.status === 'published' || isPreviewMode) &&
        (!q ||
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.tags.some((tag) => tag.toLowerCase().includes(q)))
    );
    const videos = publicBundle.videos.filter(
      (v) =>
        (v.status === 'published' || isPreviewMode) &&
        (!q ||
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.tags.some((tag) => tag.toLowerCase().includes(q)))
    );
    const gallery = publicBundle.gallery.filter(
      (g) =>
        g.visible &&
        (g.status === 'published' || isPreviewMode) &&
        (!q ||
          g.title.toLowerCase().includes(q) ||
          g.caption.toLowerCase().includes(q) ||
          g.location.toLowerCase().includes(q) ||
          g.album.toLowerCase().includes(q))
    );
    const documents = publicBundle.documents.filter(
      (d) =>
        (d.status === 'published' || isPreviewMode) &&
        (!q ||
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.format.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q))
    );
    return { articles, videos, gallery, documents };
  }, [publicBundle, isPreviewMode, q]);

  const totalCount =
    results.articles.length +
    results.videos.length +
    results.gallery.length +
    results.documents.length;

  const tabs: { id: ScopeTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: totalCount },
    { id: 'articles', label: 'Articles', count: results.articles.length },
    { id: 'videos', label: 'Videos', count: results.videos.length },
    { id: 'gallery', label: 'Gallery', count: results.gallery.length },
    { id: 'documents', label: 'Documents', count: results.documents.length },
  ];

  const handleUpdateQuery = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
      <div className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 sm:p-8 shadow-sm mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3A] dark:text-white">
          Explore &amp; Search Everything
        </h1>
        <p className="mt-1.5 text-sm text-[#4A5E7E] dark:text-[#A5BBE0]">
          Browse across articles, videos, gallery photos, and downloadable resources.
        </p>

        <div className="mt-5 relative max-w-xl">
          <input
            type="search"
            value={query}
            onChange={(e) => handleUpdateQuery(e.target.value)}
            placeholder="Search by keyword, topic, or location..."
            aria-label="Global search"
            className="w-full h-11 pl-4 pr-11 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9]"
          />
          <Search className="w-4 h-4 text-[#0878F9] absolute right-4 top-3.5 pointer-events-none" />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAF2FE] dark:bg-[#0B1D3F] border border-[#DCE8FB] dark:border-[#193360] w-fit max-w-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setScope(t.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                scope === t.id
                  ? 'bg-[#0878F9] text-white shadow-sm'
                  : 'text-[#172B4D] dark:text-[#AFC4E6] hover:text-[#0878F9]'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center">
          <p className="text-base font-bold text-[#071A3A] dark:text-white">
            No matching results for “{query}”
          </p>
          <button
            type="button"
            onClick={() => handleUpdateQuery('')}
            className="mt-3 px-4 py-2 rounded-full bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
          >
            Show All Content
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {(scope === 'all' || scope === 'articles') && results.articles.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-4">
                Articles ({results.articles.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {results.articles.map((item) => (
                  <Link
                    key={item.id}
                    to={`/articles/${item.slug}`}
                    className="group bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-4 hover:border-[#0878F9] transition-colors"
                  >
                    <p className="text-[11px] font-semibold uppercase text-[#0878F9]">{item.category}</p>
                    <h3 className="mt-1 font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2">{item.excerpt}</p>
                    <div className="mt-2.5 flex items-center gap-2 text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{item.publishedAt}</span>
                      <span>•</span>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{item.readTime}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(scope === 'all' || scope === 'videos') && results.videos.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-4">
                Videos ({results.videos.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.videos.map((v) => (
                  <Link
                    key={v.id}
                    to={`/videos?q=${encodeURIComponent(v.title)}`}
                    className="flex items-center gap-4 bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-3.5 hover:border-[#0878F9] transition-colors"
                  >
                    <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0">
                      <SafeImage
                        src={v.thumbnail}
                        alt={v.thumbnailAlt || v.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase text-[#0878F9] flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        <span>{v.category}</span>
                      </p>
                      <h3 className="font-bold text-sm text-[#071A3A] dark:text-white truncate">{v.title}</h3>
                      <p className="text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">{v.duration}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(scope === 'all' || scope === 'gallery') && results.gallery.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-4">
                Gallery Photos ({results.gallery.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {results.gallery.map((g) => (
                  <Link
                    key={g.id}
                    to={`/gallery?category=${encodeURIComponent(g.category)}`}
                    className="group bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden hover:border-[#0878F9] transition-colors"
                  >
                    <div className="aspect-[16/10] w-full">
                      <SafeImage
                        src={g.image}
                        alt={g.alt || g.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#071A3A] dark:text-white">
                      <ImageIcon className="w-3.5 h-3.5 text-[#0878F9] shrink-0" />
                      <span className="truncate">{g.title}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(scope === 'all' || scope === 'documents') && results.documents.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-4">
                Documents ({results.documents.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {results.documents.map((d) => (
                  <Link
                    key={d.id}
                    to={`/documents?q=${encodeURIComponent(d.title)}`}
                    className="flex items-center justify-between gap-3 bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-4 hover:border-[#0878F9] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-5 h-5 text-[#0878F9] shrink-0" />
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-[#071A3A] dark:text-white truncate">
                          {d.title} ({d.format})
                        </h3>
                        <p className="text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">{d.fileSize}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0878F9] shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

