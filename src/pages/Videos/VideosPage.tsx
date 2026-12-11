import { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, Pause, Play, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import type { CmsVideo } from '../../cms/types';
import { isSafeUrl } from '../../cms/utils/sanitize';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { PageHero } from '../../components/Hero/PageHero';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';

export function VideosPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'videos');
  const [searchParams, setSearchParams] = useSearchParams();

  const publishedVideos = useMemo(
    () =>
      [...publicBundle.videos]
        .filter((v) => v.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.videos]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    publishedVideos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, [publishedVideos]);

  const initialCat = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeVideo, setActiveVideo] = useState<CmsVideo | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && categories.includes(paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams, categories]);

  useEffect(() => {
    if (!activeVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideo(null);
        setIsPlayingPreview(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideo]);

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedVideos.filter((video) => {
      const matchesCat = selectedCategory === 'All' || video.category === selectedCategory;
      const matchesQuery =
        !q ||
        video.title.toLowerCase().includes(q) ||
        video.description.toLowerCase().includes(q) ||
        video.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [publishedVideos, selectedCategory, query]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'Videos'}
        subtitle={page?.hero.subtitle || 'WATCH • LEARN • EXPLORE'}
        quote={page?.hero.quote || 'Stories in Motion from Trails to Studio.'}
        image={page?.hero.image || '/images/hero-gallery-camera.png'}
        imageAlt={page?.hero.imageAlt || 'DSLR video camera overlooking the Himalayan mountains'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <SectionHeading
          title="Latest Videos"
          linkLabel={selectedCategory !== 'All' ? 'View All' : undefined}
          onLinkClick={selectedCategory !== 'All' ? () => handleSelectCategory('All') : undefined}
        />

        {/* Category Filter & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAF2FE] dark:bg-[#0B1D3F] border border-[#DCE8FB] dark:border-[#193360] max-w-full">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => handleSelectCategory(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === category
                    ? 'bg-[#0878F9] text-white shadow-sm'
                    : 'text-[#172B4D] dark:text-[#AFC4E6] hover:text-[#0878F9] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos..."
              aria-label="Search videos"
              className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9]"
            />
            <Search className="w-4 h-4 text-[#6B7E9D] absolute right-3 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Videos Grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredVideos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => {
                  setActiveVideo(video);
                  setIsPlayingPreview(true);
                }}
                className="group text-left bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full bg-[#071A3A] overflow-hidden">
                    <SafeImage
                      src={video.thumbnail}
                      alt={video.thumbnailAlt || video.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[#00132F]/25 group-hover:bg-[#00132F]/40 transition-colors flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-white/95 text-[#0878F9] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute right-2.5 bottom-2.5 px-2 py-0.5 rounded-md bg-[#00132F]/85 text-white text-[11px] font-semibold tabular-nums">
                      {video.duration}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
                      {video.category}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9] dark:group-hover:text-[#63AAFF] transition-colors leading-snug text-balance">
                      {video.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 leading-relaxed">
                      {video.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[#EDF3FD] dark:border-[#162F59] flex items-center gap-2 text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{video.publishedAt}</span>
                  <span aria-hidden="true">•</span>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{video.duration}</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center">
            <p className="text-base font-semibold text-[#071A3A] dark:text-white">
              No videos matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleSelectCategory('All');
              }}
              className="mt-3 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}

      {/* Video Viewing Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/80 backdrop-blur-sm"
          onClick={() => {
            setActiveVideo(null);
            setIsPlayingPreview(false);
          }}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
              <div>
                <p className="text-xs font-semibold text-[#0878F9] dark:text-[#63AAFF]">
                  {activeVideo.category}
                </p>
                <h3 id="video-modal-title" className="text-base sm:text-lg font-bold text-[#071A3A] dark:text-white">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveVideo(null);
                  setIsPlayingPreview(false);
                }}
                aria-label="Close video viewer"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#122952] text-[#071A3A] dark:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-[#040E21] overflow-hidden">
              {activeVideo.embedUrl && isSafeUrl(activeVideo.embedUrl) ? (
                <iframe
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <SafeImage
                    src={activeVideo.thumbnail}
                    alt={activeVideo.thumbnailAlt || activeVideo.title}
                    loading="eager"
                    className={`w-full h-full object-cover transition-transform duration-1000 ${
                      isPlayingPreview ? 'scale-105 opacity-75' : 'opacity-65'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/90 via-transparent to-[#00132F]/35 flex flex-col justify-between p-5 text-white">
                    <div className="text-xs font-medium bg-black/50 w-fit px-3 py-1 rounded-full">
                      Story Preview Mode — Supply a YouTube/Vimeo link in Admin CMS for inline playback
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setIsPlayingPreview((prev) => !prev)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        {isPlayingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                        <span>{isPlayingPreview ? 'Pause Preview' : 'Play Preview'}</span>
                      </button>
                      <span className="text-xs font-semibold tabular-nums bg-black/55 px-2.5 py-1 rounded-md">
                        Duration: {activeVideo.duration}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-5 space-y-3">
              <p className="text-sm text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
                {activeVideo.description}
              </p>
              {activeVideo.highlights.length > 0 && (
                <div className="rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF] mb-2">
                    Chapters & Highlights
                  </p>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#071A3A] dark:text-white tabular-nums">
                    {activeVideo.highlights.map((hl, i) => (
                      <li key={i}>{hl}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
