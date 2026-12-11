import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { ContentCard } from '../../components/Cards/ContentCard';
import { PageHero } from '../../components/Hero/PageHero';

const INITIAL_VISIBLE = 6;

export function ArticlesPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'articles');

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  const publishedArticles = useMemo(
    () =>
      [...publicBundle.articles]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.articles]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    publishedArticles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [publishedArticles]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedArticles.filter((article) => {
      const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [publishedArticles, selectedCategory, query]);

  const visibleArticles =
    showAll || selectedCategory !== 'All' || query.trim() !== ''
      ? filteredArticles
      : filteredArticles.slice(0, INITIAL_VISIBLE);

  const handleViewAll = () => {
    setSelectedCategory('All');
    setQuery('');
    setShowAll(true);
  };

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'Articles'}
        subtitle={page?.hero.subtitle || 'WRITER • CREATOR • EXPLORER'}
        quote={page?.hero.quote || 'Thoughts, Travel Stories and Practical Guides.'}
        image={page?.hero.image || '/images/hero-articles-watch.png'}
        imageAlt={page?.hero.imageAlt || 'Hand holding a compass watch against snowy Himalayan mountains'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <SectionHeading
          title="Latest Articles"
          linkLabel={showAll ? undefined : 'View All'}
          onLinkClick={showAll ? undefined : handleViewAll}
        />

        {/* Filter & Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAF2FE] dark:bg-[#0B1D3F] border border-[#DCE8FB] dark:border-[#193360] max-w-full">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-[#0878F9] text-white shadow-sm'
                    : 'text-[#172B4D] dark:text-[#AFC4E6] hover:text-[#0878F9] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9]"
            />
            <Search className="w-4 h-4 text-[#6B7E9D] absolute right-3 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Articles Grid */}
        {visibleArticles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleArticles.map((article) => (
              <ContentCard
                key={article.id}
                to={`/articles/${article.slug}`}
                title={article.title}
                image={article.image}
                imageAlt={article.imageAlt || article.title}
                publishedAt={article.publishedAt}
                readTime={article.readTime}
                category={article.category}
                excerpt={article.excerpt}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center">
            <p className="text-base font-semibold text-[#071A3A] dark:text-white">
              No articles matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
              className="mt-3 px-4 py-2 rounded-full bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Load More Control */}
        {!showAll &&
          selectedCategory === 'All' &&
          query.trim() === '' &&
          filteredArticles.length > INITIAL_VISIBLE && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="px-6 py-2.5 rounded-full border border-[#0878F9] text-[#0878F9] dark:text-[#63AAFF] hover:bg-[#0878F9] hover:text-white dark:hover:text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Load More Articles ({filteredArticles.length - INITIAL_VISIBLE} more)
              </button>
            </div>
          )}
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}
    </div>
  );
}
