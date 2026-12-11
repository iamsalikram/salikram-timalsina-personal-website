import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Film,
  FolderDown,
  MapPin,
  Pause,
  Play,
  PlayCircle,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { indexedDbCmsRepository } from '../../cms/storage/repository';
import type { CmsDocument, CmsDocumentFormat, CmsVideo } from '../../cms/types';
import { isSafeUrl, sanitizeUrl } from '../../cms/utils/sanitize';
import { CrownAccent, GoldenSwoosh, SectionHeading } from '../../components/Brand/DecorativeAccents';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';
import { SocialShowcase } from '../../components/SocialShowcase/SocialShowcase';
import { UpdatesTicker } from '../../components/UpdatesTicker/UpdatesTicker';

export function HomePage() {
  const { publicBundle } = useCms();
  const home = publicBundle.homeConfig;
  const homePageRecord = publicBundle.pages.find((p) => p.systemKey === 'home');

  const [watchModalOpen, setWatchModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState<CmsVideo | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeDoc, setActiveDoc] = useState<CmsDocument | null>(null);
  const [docBlobUrl, setDocBlobUrl] = useState<string>('');

  useEffect(() => {
    if (homePageRecord?.seo.title) document.title = homePageRecord.seo.title;
    if (homePageRecord?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', homePageRecord.seo.description);
    }
  }, [homePageRecord]);

  useEffect(() => {
    if (!activeDoc || !activeDoc.downloadUrl) {
      setDocBlobUrl('');
      return;
    }
    let active = true;
    indexedDbCmsRepository.resolveMediaBlobUrl(activeDoc.downloadUrl).then((url) => {
      if (active) setDocBlobUrl(url);
    });
    return () => {
      active = false;
    };
  }, [activeDoc]);

  const publishedArticles = useMemo(
    () =>
      [...publicBundle.articles]
        .filter((a) => a.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.articles]
  );

  const displayArticles = useMemo(() => {
    const selectedIds = home.articlesSection.featuredIds;
    const matched =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => publishedArticles.find((a) => a.id === id))
            .filter((a): a is NonNullable<typeof a> => Boolean(a))
        : publishedArticles.filter((a) => a.featuredOnHome);
    const pool = matched.length > 0 ? matched : publishedArticles;
    return pool.slice(0, home.articlesSection.maxItems || 4);
  }, [publishedArticles, home.articlesSection]);

  const publishedVideos = useMemo(
    () =>
      [...publicBundle.videos]
        .filter((v) => v.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.videos]
  );

  const featuredVideos = useMemo(() => {
    const selectedIds = home.videosSection.featuredIds;
    const matched =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => publishedVideos.find((v) => v.id === id))
            .filter((v): v is NonNullable<typeof v> => Boolean(v))
        : publishedVideos.filter((v) => v.featured);
    const pool = matched.length > 0 ? matched : publishedVideos;
    return pool.slice(0, home.videosSection.maxItems || 3);
  }, [publishedVideos, home.videosSection]);

  const visibleGallery = useMemo(
    () =>
      [...publicBundle.gallery]
        .filter((g) => g.visible && g.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.gallery]
  );

  const featuredGallery = useMemo(() => {
    const selectedIds = home.gallerySection.featuredIds;
    const matched =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => visibleGallery.find((g) => g.id === id))
            .filter((g): g is NonNullable<typeof g> => Boolean(g))
        : visibleGallery.filter((g) => g.featured);
    const pool = matched.length > 0 ? matched : visibleGallery;
    return pool.slice(0, home.gallerySection.maxItems || 6);
  }, [visibleGallery, home.gallerySection]);

  const publishedDocs = useMemo(
    () => publicBundle.documents.filter((d) => d.status === 'published'),
    [publicBundle.documents]
  );

  const featuredDocuments = useMemo(() => {
    const selectedIds = home.documentsSection.featuredIds;
    const matched =
      selectedIds.length > 0
        ? selectedIds
            .map((id) => publishedDocs.find((d) => d.id === id))
            .filter((d): d is NonNullable<typeof d> => Boolean(d))
        : publishedDocs;
    const pool = matched.length > 0 ? matched : publishedDocs;
    return pool.slice(0, home.documentsSection.maxItems || 3);
  }, [publishedDocs, home.documentsSection]);

  const activeUpdates = useMemo(
    () =>
      [...publicBundle.updatesTicker]
        .filter((item) => item.active)
        .sort((a, b) => a.order - b.order),
    [publicBundle.updatesTicker]
  );

  const creatorPillars = useMemo(() => {
    const counts = {
      articles: `${publishedArticles.length} Articles`,
      videos: `${publishedVideos.length} Videos`,
      gallery: `${visibleGallery.length} Photos`,
      documents: `${publishedDocs.length} Guides`,
    };
    const icons = {
      articles: { icon: FileText, badgeBg: 'bg-[#0878F9]' },
      videos: { icon: Film, badgeBg: 'bg-[#E11D48]' },
      gallery: { icon: Camera, badgeBg: 'bg-[#059669]' },
      documents: { icon: FolderDown, badgeBg: 'bg-[#D97706]' },
    };
    return home.exploreWorld.pillars.map((p) => ({
      ...p,
      countLabel: counts[p.kind],
      icon: icons[p.kind].icon,
      badgeBg: icons[p.kind].badgeBg,
    }));
  }, [home.exploreWorld.pillars, publishedArticles.length, publishedVideos.length, visibleGallery.length, publishedDocs.length]);

  const handleGalleryPrev = useCallback(() => {
    if (lightboxIndex === null || featuredGallery.length === 0) return;
    setLightboxIndex((lightboxIndex - 1 + featuredGallery.length) % featuredGallery.length);
  }, [lightboxIndex, featuredGallery.length]);

  const handleGalleryNext = useCallback(() => {
    if (lightboxIndex === null || featuredGallery.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % featuredGallery.length);
  }, [lightboxIndex, featuredGallery.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWatchModalOpen(false);
        setActiveVideo(null);
        setIsPlayingPreview(false);
        setLightboxIndex(null);
        setActiveDoc(null);
      }
      if (lightboxIndex !== null) {
        if (e.key === 'ArrowLeft') handleGalleryPrev();
        if (e.key === 'ArrowRight') handleGalleryNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleGalleryPrev, handleGalleryNext]);

  const renderFormatIcon = (format: CmsDocumentFormat) => {
    let bg = 'bg-[#0878F9]';
    let IconComp = FileText;
    if (format === 'PDF') {
      bg = 'bg-[#E11D48]';
    } else if (format === 'XLS' || format === 'XLSX') {
      bg = 'bg-[#059669]';
      IconComp = FileSpreadsheet;
    } else if (format === 'PPT' || format === 'PPTX') {
      bg = 'bg-[#D97706]';
    }

    return (
      <div className="relative w-12 h-14 flex flex-col items-center justify-center rounded-xl shadow-sm overflow-hidden shrink-0 select-none">
        <div className={`w-full h-full ${bg} text-white flex flex-col items-center justify-center gap-0.5`}>
          <IconComp className="w-4 h-4 opacity-95" />
          <span className="text-[10px] font-extrabold tracking-wider">{format}</span>
        </div>
        <div className="absolute top-0 right-0 w-3 h-3 bg-white/30 rounded-bl-md" aria-hidden="true" />
      </div>
    );
  };

  const activeLightboxPhoto = lightboxIndex !== null ? featuredGallery[lightboxIndex] : null;
  const customHomeSections = (homePageRecord?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const articlesGridCols =
    home.articlesSection.layout === 'grid-2'
      ? 'md:grid-cols-2'
      : home.articlesSection.layout === 'grid-3'
      ? 'md:grid-cols-3'
      : 'md:grid-cols-2 lg:grid-cols-4';

  const videosGridCols =
    home.videosSection.layout === 'grid-2' ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <div>
      {/* LATEST UPDATES TICKER */}
      <UpdatesTicker />

      {/* CREATOR DASHBOARD & HERO SHOWCASE */}
      {(home.hero.visible || home.exploreWorld.visible || home.socialSection.visible || home.highlightsSection.visible) && (
        <section className="relative overflow-hidden bg-gradient-to-b from-[#D7E8FD] via-[#ECF4FF] to-[#F7FAFF] dark:from-[#051430] dark:via-[#071A3C] dark:to-[#040E21] border-b border-[#DCE8FB] dark:border-[#16305C]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-6">
            {/* HERO SHOWCASE CARD */}
            {home.hero.visible && (
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#C6E0FF] via-[#E3F0FF] to-[#F4F9FF] dark:from-[#081C40] dark:via-[#0A224D] dark:to-[#06142E] border border-[#C7DDFC] dark:border-[#1C3B70] shadow-md">
                <svg
                  viewBox="0 0 1200 420"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-25"
                  aria-hidden="true"
                >
                  <path
                    d="M0,420 L0,255 L110,195 L220,245 L370,145 L510,228 L680,132 L850,215 L850,420 Z"
                    className="fill-[#B2D1FA] dark:fill-[#133166]"
                  />
                  <path
                    d="M0,420 L0,315 L140,270 L290,315 L450,245 L630,305 L810,255 L810,420 Z"
                    className="fill-[#95BDF4] dark:fill-[#0B1F47]"
                  />
                </svg>

                {home.hero.decorativePineImage && (
                  <div className="hidden sm:block absolute left-0 bottom-0 w-20 lg:w-28 h-40 lg:h-48 pointer-events-none opacity-80 dark:opacity-50">
                    <SafeImage
                      src={home.hero.decorativePineImage}
                      alt="Himalayan pine trees"
                      loading="eager"
                      className="w-full h-full object-cover object-left-bottom [mask-image:linear-gradient(to_right,black_45%,transparent_100%)]"
                    />
                  </div>
                )}

                <div className="relative p-5 sm:p-7 lg:p-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Mobile Photo Banner */}
                  <div className="md:hidden relative w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-md border border-white/60 dark:border-[#244682]">
                    <SafeImage
                      src={home.hero.personalPhoto}
                      alt={home.hero.personalPhotoAlt}
                      loading="eager"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute right-3 bottom-2.5 text-right pointer-events-none select-none">
                      <p className="font-script text-lg font-bold text-white drop-shadow-[0_2px_6px_rgba(0,19,47,0.85)] leading-tight">
                        {home.hero.rightScriptTop} {home.hero.rightScriptBottom}
                      </p>
                    </div>
                  </div>

                  {/* Intro & Actions */}
                  <div
                    className={`md:col-span-7 z-10 ${
                      home.hero.decorativePineImage && home.hero.imagePosition !== 'left'
                        ? 'sm:pl-10 lg:pl-14'
                        : 'sm:pl-2'
                    } ${home.hero.imagePosition === 'left' ? 'md:order-2' : 'md:order-1'}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-script text-2xl sm:text-3xl font-bold text-[#071A3A] dark:text-[#F5F9FF]">
                        {home.hero.greeting}
                      </span>
                      <GoldenSwoosh className="w-20 sm:w-24 h-2.5 mt-1" />
                    </div>

                    <div className="relative inline-block mt-0.5">
                      <h1 className="text-3xl sm:text-4xl xl:text-[46px] font-extrabold tracking-tight text-[#071A3A] dark:text-white leading-[1.08] pr-10 text-balance">
                        {home.hero.mainHeading || home.hero.name}
                      </h1>
                      <CrownAccent className="w-8 h-6 sm:w-9 sm:h-7 absolute -top-3.5 right-0 rotate-12" />
                    </div>

                    <p className="mt-2 text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#172B4D] dark:text-[#9FC0ED] uppercase">
                      {home.hero.tagline}
                    </p>

                    <blockquote className="mt-4 flex items-start gap-2">
                      <span
                        className="font-serif-quote text-3xl leading-none text-[#FFB900] select-none -mt-1"
                        aria-hidden="true"
                      >
                        “
                      </span>
                      <p className="font-serif-quote italic text-lg sm:text-xl font-medium text-[#071A3A] dark:text-[#F0F6FF] leading-snug">
                        {home.hero.quote}
                      </p>
                    </blockquote>

                    <p className="mt-2.5 text-xs sm:text-sm text-[#172B4D] dark:text-[#C4D6F2] max-w-xl leading-relaxed">
                      {home.hero.intro}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <Link
                        to={home.hero.primaryButtonUrl || '/about'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs sm:text-sm font-semibold shadow-md shadow-[#0878F9]/30 transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap"
                      >
                        <span>{home.hero.primaryButtonLabel || 'Explore My Journey'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                      {home.hero.secondaryButtonAction === 'link' ? (
                        <Link
                          to={home.hero.secondaryButtonUrl || '/videos'}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#071A3A]/70 dark:border-white/50 bg-white/80 dark:bg-[#0B1E42]/80 hover:bg-white dark:hover:bg-[#112A58] text-[#071A3A] dark:text-white text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap"
                        >
                          <PlayCircle className="w-4 h-4 text-[#0878F9] dark:text-[#FFB900]" />
                          <span>{home.hero.secondaryButtonLabel || 'Watch About Me'}</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setWatchModalOpen(true)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#071A3A]/70 dark:border-white/50 bg-white/80 dark:bg-[#0B1E42]/80 hover:bg-white dark:hover:bg-[#112A58] text-[#071A3A] dark:text-white text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer"
                        >
                          <PlayCircle className="w-4 h-4 text-[#0878F9] dark:text-[#FFB900]" />
                          <span>{home.hero.secondaryButtonLabel || 'Watch About Me'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Desktop/Tablet Personal Portrait */}
                  <div
                    className={`hidden md:flex md:col-span-5 relative ${
                      home.hero.imagePosition === 'left' ? 'md:order-1 justify-start' : 'md:order-2 justify-end'
                    }`}
                  >
                    <div className="relative w-full max-w-[440px] aspect-[4/3.15] rounded-2xl overflow-hidden shadow-xl border border-white/70 dark:border-[#244682]">
                      <SafeImage
                        src={home.hero.personalPhoto}
                        alt={home.hero.personalPhotoAlt}
                        loading="eager"
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00132F]/70 to-transparent pointer-events-none" />
                      <div className="absolute right-3.5 bottom-3 text-right pointer-events-none select-none">
                        <p className="font-script text-lg xl:text-xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,19,47,0.85)] leading-tight">
                          {home.hero.rightScriptTop}
                        </p>
                        <p className="font-script text-lg xl:text-xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,19,47,0.85)] leading-tight">
                          {home.hero.rightScriptBottom}
                        </p>
                        <GoldenSwoosh className="w-20 h-2 ml-auto mt-0.5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BALANCED TWO-COLUMN HUB: EXPLORE MY WORLD + HIGHLIGHTS (LEFT) & CONNECT WITH ME (RIGHT) */}
            {(home.exploreWorld.visible || home.highlightsSection.visible || home.socialSection.visible) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: EXPLORE MY WORLD + LATEST HIGHLIGHTS */}
                {(home.exploreWorld.visible || home.highlightsSection.visible) && (
                  <div
                    className={`${
                      home.socialSection.visible ? 'lg:col-span-6' : 'lg:col-span-12'
                    } flex flex-col gap-5`}
                  >
                    {home.exploreWorld.visible && (
                      <div
                        aria-label="Creator showcase areas"
                        className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm p-5 sm:p-6"
                      >
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-1.5 h-5 rounded-full bg-[#0878F9] shrink-0" aria-hidden="true" />
                            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#071A3A] dark:text-white truncate">
                              {home.exploreWorld.heading}
                            </h2>
                          </div>
                          <span className="text-xs font-medium text-[#516382] dark:text-[#96AED6] whitespace-nowrap shrink-0">
                            {home.exploreWorld.slogan}
                          </span>
                        </div>

                        <div
                          className={`grid grid-cols-2 ${
                            home.socialSection.visible ? 'sm:grid-cols-2' : 'sm:grid-cols-4'
                          } gap-3.5`}
                        >
                          {creatorPillars.map((pillar) => {
                            const IconComp = pillar.icon;
                            return (
                              <a
                                key={pillar.id}
                                href={pillar.href}
                                className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-[#CFE0FB] dark:border-[#1D3B70] bg-[#071A3A] shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
                              >
                                <SafeImage
                                  src={pillar.image}
                                  alt={pillar.label}
                                  loading="eager"
                                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/95 via-[#00132F]/45 to-[#00132F]/15" />

                                <div className="absolute inset-0 p-3.5 flex flex-col justify-between text-white">
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`w-8 h-8 rounded-xl ${pillar.badgeBg} text-white flex items-center justify-center shadow-md`}
                                    >
                                      <IconComp className="w-4 h-4" />
                                    </span>
                                    <span className="text-[10px] font-bold tracking-wide uppercase text-white/90 bg-black/35 backdrop-blur-xs px-2 py-0.5 rounded-md tabular-nums">
                                      {pillar.countLabel}
                                    </span>
                                  </div>

                                  <div>
                                    <h3 className="text-sm sm:text-base font-extrabold leading-tight group-hover:text-[#7CC0FF] transition-colors">
                                      {pillar.label}
                                    </h3>
                                    <p className="text-[11px] text-white/80 mt-0.5 flex items-center justify-between">
                                      <span>{pillar.subtitle}</span>
                                      <ArrowRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                                    </p>
                                  </div>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {home.highlightsSection.visible && (
                      <div className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <Bell className="w-4 h-4 text-[#0878F9] shrink-0" />
                            <h2 className="text-sm font-extrabold text-[#071A3A] dark:text-white uppercase tracking-wider truncate">
                              {home.highlightsSection.heading || 'Latest Highlights'}
                            </h2>
                          </div>
                          <span className="text-xs font-medium text-[#516382] dark:text-[#96AED6] tabular-nums whitespace-nowrap shrink-0">
                            {activeUpdates.length} active
                          </span>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y sm:divide-y-0 divide-[#EDF3FD] dark:divide-[#162F59]">
                          {activeUpdates.map((item) => (
                            <li
                              key={item.id}
                              className="sm:border-b sm:border-[#EDF3FD] sm:dark:border-[#162F59]"
                            >
                              <Link
                                to={item.route}
                                className="group py-2.5 flex items-center justify-between gap-2.5 text-xs text-[#172B4D] dark:text-[#CFE0FC] hover:text-[#0878F9] dark:hover:text-[#63AAFF] transition-colors"
                              >
                                <span className="font-medium line-clamp-1">{item.text}</span>
                                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* RIGHT COLUMN: CONNECT WITH ME (SOCIAL SHOWCASE & CONTROLLED EMBEDS) */}
                {home.socialSection.visible && (
                  <div
                    className={
                      home.exploreWorld.visible || home.highlightsSection.visible
                        ? 'lg:col-span-6'
                        : 'lg:col-span-12'
                    }
                  >
                    <SocialShowcase />
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 1: LATEST ARTICLES */}
      {home.articlesSection.visible && (
        <section id="articles-showcase" className="bg-white dark:bg-[#040E21] py-12 sm:py-16">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title={home.articlesSection.heading || 'Latest Articles'}
              linkLabel={home.articlesSection.linkLabel || 'View All Articles'}
              linkTo="/articles"
            />
            {home.articlesSection.description && (
              <p className="-mt-3 mb-6 text-sm text-[#516382] dark:text-[#96AED6]">
                {home.articlesSection.description}
              </p>
            )}

            <div
              className={`flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 scroll-pl-4 sm:scroll-pl-6 no-scrollbar md:grid ${articlesGridCols} md:gap-6 md:overflow-visible md:pb-0 md:mx-0 md:px-0 md:scroll-pl-0`}
            >
              {displayArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/articles/${article.slug}`}
                  className="min-w-[272px] sm:min-w-[300px] md:min-w-0 snap-start group flex flex-col bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D]">
                    <SafeImage
                      src={article.image}
                      alt={article.imageAlt || article.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
                        {article.category}
                      </p>
                      <h3 className="mt-1.5 text-base sm:text-[17px] font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9] dark:group-hover:text-[#63AAFF] transition-colors leading-snug text-balance">
                        {article.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#EDF3FD] dark:border-[#162F59] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{article.publishedAt}</span>
                        </span>
                        <span aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{article.readTime}</span>
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0878F9] dark:text-[#63AAFF] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                        <span>Read</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: LATEST VIDEOS */}
      {home.videosSection.visible && (
        <section
          id="videos-showcase"
          className="bg-[#F1F7FF] dark:bg-[#07152E] py-12 sm:py-16 border-y border-[#DCE8FB] dark:border-[#16305C]"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title={home.videosSection.heading || 'Latest Videos'}
              linkLabel={home.videosSection.linkLabel || 'View All Videos'}
              linkTo="/videos"
            />

            <div
              className={`flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 scroll-pl-4 sm:scroll-pl-6 no-scrollbar md:grid ${videosGridCols} md:gap-6 lg:gap-7 md:overflow-visible md:pb-0 md:mx-0 md:px-0 md:scroll-pl-0`}
            >
              {featuredVideos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => {
                    setActiveVideo(video);
                    setIsPlayingPreview(true);
                  }}
                  className="min-w-[285px] sm:min-w-[320px] md:min-w-0 snap-start group text-left bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
                >
                  <div>
                    <div className="relative aspect-video w-full bg-[#071A3A] overflow-hidden">
                      <SafeImage
                        src={video.thumbnail}
                        alt={video.thumbnailAlt || video.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/70 via-[#00132F]/20 to-transparent group-hover:from-[#00132F]/80 transition-colors flex items-center justify-center">
                        <span className="w-14 h-14 rounded-full bg-white/95 text-[#0878F9] flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-[#0878F9] group-hover:text-white transition-all duration-200">
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span className="absolute right-3 bottom-3 px-2.5 py-1 rounded-md bg-[#00132F]/85 text-white text-xs font-bold tabular-nums">
                        {video.duration}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
                        {video.category}
                      </p>
                      <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9] dark:group-hover:text-[#63AAFF] transition-colors leading-snug text-balance">
                        {video.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 leading-relaxed">
                        {video.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#EDF3FD] dark:border-[#162F59] flex items-center justify-between text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{video.publishedAt}</span>
                    </span>
                    <span className="font-bold text-[#0878F9] dark:text-[#63AAFF] inline-flex items-center gap-1">
                      <span>Watch Video</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: LATEST GALLERY */}
      {home.gallerySection.visible && (
        <section id="gallery-showcase" className="bg-white dark:bg-[#040E21] py-12 sm:py-16">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title={home.gallerySection.heading || 'Latest Gallery'}
              linkLabel={home.gallerySection.linkLabel || 'View Full Gallery'}
              linkTo="/gallery"
            />

            <div className="grid grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5">
              {featuredGallery.map((photo, index) => {
                const isWide = home.gallerySection.layout === 'bento' && (index === 0 || index === 5);
                const colClass =
                  home.gallerySection.layout === 'grid-3'
                    ? 'col-span-1 lg:col-span-4'
                    : home.gallerySection.layout === 'grid-4'
                    ? 'col-span-1 lg:col-span-3'
                    : isWide
                    ? 'col-span-2 lg:col-span-6'
                    : 'col-span-1 lg:col-span-3';
                const heightClass = isWide ? 'h-48 sm:h-64' : 'h-40 sm:h-64';

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className={`${colClass} ${heightClass} group relative rounded-2xl overflow-hidden bg-[#EAF2FE] dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-xl transition-all duration-200 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]`}
                  >
                    <SafeImage
                      src={photo.image}
                      alt={photo.alt || photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/85 via-[#00132F]/20 to-transparent opacity-90 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3.5 sm:p-5">
                      <p className="text-xs sm:text-base font-bold text-white leading-tight line-clamp-1">
                        {photo.title}
                      </p>
                      <p className="text-[11px] sm:text-xs text-white/85 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFB900] shrink-0" />
                        <span className="line-clamp-1">{photo.location}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: LATEST DOCUMENTS */}
      {home.documentsSection.visible && (
        <section
          id="documents-showcase"
          className="bg-[#F1F7FF] dark:bg-[#07152E] py-12 sm:py-16 border-t border-[#DCE8FB] dark:border-[#16305C]"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title={home.documentsSection.heading || 'Latest Documents'}
              linkLabel={home.documentsSection.linkLabel || 'View All Documents'}
              linkTo="/documents"
            />

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 scroll-pl-4 sm:scroll-pl-6 no-scrollbar md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0 md:mx-0 md:px-0 md:scroll-pl-0">
              {featuredDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="min-w-[285px] sm:min-w-[320px] md:min-w-0 snap-start bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 sm:p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="flex items-start gap-4">
                    {renderFormatIcon(doc.format)}
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
                        {doc.category} • {doc.fileSize}
                      </span>
                      <h3 className="mt-1 text-base sm:text-lg font-bold text-[#071A3A] dark:text-white leading-snug">
                        {doc.title} ({doc.format})
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 leading-relaxed">
                        {doc.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EDF3FD] dark:border-[#162F59] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
                      Updated {doc.updatedAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EAF3FF] dark:bg-[#112A58] hover:bg-[#0878F9] text-[#0878F9] dark:text-[#7BB8FF] hover:text-white dark:hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Document</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* EXTRA CUSTOM SECTIONS ATTACHED TO HOMEPAGE IN PAGE BUILDER */}
      {customHomeSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}

      {/* INTERACTIVE MODAL: WATCH ABOUT ME */}
      {watchModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="watch-about-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
          onClick={() => setWatchModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
              <div>
                <h3 id="watch-about-title" className="text-lg font-bold text-[#071A3A] dark:text-white">
                  Introduction — {home.hero.name}
                </h3>
                <p className="text-xs text-[#516382] dark:text-[#96AED6]">{home.hero.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setWatchModalOpen(false)}
                aria-label="Close introduction preview"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#122952] text-[#071A3A] dark:text-white flex items-center justify-center hover:bg-[#DCEBFF] dark:hover:bg-[#1A3970] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-[#071A3A] overflow-hidden">
              <SafeImage
                src={home.hero.personalPhoto}
                alt={home.hero.personalPhotoAlt}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/90 via-[#00132F]/40 to-transparent flex flex-col justify-end p-6 text-white">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFB900] mb-2">
                  <Play className="w-4 h-4 fill-current" />
                  <span>Video Story Preview</span>
                </div>
                <p className="text-base sm:text-lg font-semibold leading-snug max-w-xl">
                  “{publicBundle.aboutContent.whoAmIParagraph1}”
                </p>
              </div>
            </div>

            <div className="p-5 flex flex-wrap items-center justify-between gap-3 bg-[#F7FAFF] dark:bg-[#07152E]">
              <p className="text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0]">
                Explore full travel diaries in Videos or read my complete story.
              </p>
              <div className="flex items-center gap-2.5">
                <Link
                  to="/videos"
                  onClick={() => setWatchModalOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Open Videos
                </Link>
                <Link
                  to="/about"
                  onClick={() => setWatchModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0E2247] text-[#071A3A] dark:text-white text-xs sm:text-sm font-semibold hover:border-[#0878F9] transition-colors"
                >
                  Read About Me
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE MODAL: VIDEO PREVIEW / EMBED PLAYER */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-video-modal-title"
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
                <h3 id="home-video-modal-title" className="text-base sm:text-lg font-bold text-[#071A3A] dark:text-white">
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
                      Story Preview Mode — Add a YouTube/Vimeo link in Admin CMS for full playback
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

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
                {activeVideo.description}
              </p>
              <Link
                to="/videos"
                onClick={() => setActiveVideo(null)}
                className="px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold whitespace-nowrap shrink-0 text-center"
              >
                Explore All Videos
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE MODAL: GALLERY LIGHTBOX */}
      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${activeLightboxPhoto.title}`}
          className="fixed inset-0 z-50 bg-[#000D22]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#071630] border border-white/15 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div className="text-xs sm:text-sm text-[#B4C9EA] tabular-nums">
                Photo {lightboxIndex + 1} of {featuredGallery.length} • {activeLightboxPhoto.category}
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/gallery"
                  onClick={() => setLightboxIndex(null)}
                  className="text-xs font-semibold text-[#68ADFF] hover:underline"
                >
                  Open Full Gallery →
                </Link>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lightbox"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative aspect-[16/10] bg-black flex items-center justify-center">
              <SafeImage
                src={activeLightboxPhoto.image}
                alt={activeLightboxPhoto.alt || activeLightboxPhoto.title}
                loading="eager"
                className="w-full h-full object-contain"
              />

              <button
                type="button"
                onClick={handleGalleryPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#0878F9] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleGalleryNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#0878F9] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{activeLightboxPhoto.title}</h3>
                <p className="text-xs sm:text-sm text-[#BDD0EE] mt-0.5">{activeLightboxPhoto.caption}</p>
              </div>
              <div className="text-xs text-[#9BB4DC] space-y-1 shrink-0 sm:text-right">
                <p className="flex items-center sm:justify-end gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FFB900]" />
                  <span>{activeLightboxPhoto.location}</span>
                </p>
                <p className="flex items-center sm:justify-end gap-1.5 tabular-nums">
                  <Camera className="w-3.5 h-3.5 text-[#63AAFF]" />
                  <span>{activeLightboxPhoto.cameraMeta}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE MODAL: DOCUMENT PREVIEW */}
      {activeDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-doc-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
          onClick={() => setActiveDoc(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
              <div>
                <h3 id="home-doc-modal-title" className="text-lg font-bold text-[#071A3A] dark:text-white">
                  {activeDoc.title} ({activeDoc.format})
                </h3>
                <p className="text-xs text-[#516382] dark:text-[#96AED6] tabular-nums">
                  {activeDoc.fileSize} • Updated {activeDoc.updatedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                aria-label="Close document preview"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#122952] text-[#071A3A] dark:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {!activeDoc.availableForDirectDownload && (
                <div className="rounded-xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#5C4100] dark:text-[#FFD873]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D99B00]" />
                  <div>
                    <p className="font-semibold">File Not Yet Uploaded</p>
                    <p className="mt-0.5 opacity-90">
                      Direct download for <code className="font-mono">{activeDoc.fileName}</code> will activate once uploaded via Admin CMS Documents. Review the included outline below.
                    </p>
                  </div>
                </div>
              )}

              <p className="text-sm text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
                {activeDoc.description}
              </p>

              <div className="rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF] mb-2.5">
                  Included Sections Preview
                </p>
                <ul className="space-y-1.5 text-sm text-[#071A3A] dark:text-white">
                  {activeDoc.previewSections.map((sec, i) => (
                    <li key={i}>{sec}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex items-center justify-between gap-3">
              <Link
                to="/documents"
                onClick={() => setActiveDoc(null)}
                className="text-xs sm:text-sm font-semibold text-[#0878F9] hover:underline"
              >
                Browse All Documents →
              </Link>
              <div className="flex items-center gap-2">
                {activeDoc.availableForDirectDownload && docBlobUrl && (
                  <a
                    href={sanitizeUrl(docBlobUrl)}
                    download={activeDoc.fileName || `${activeDoc.title}.${activeDoc.format.toLowerCase()}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs sm:text-sm font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{activeDoc.downloadLabel || 'Download'}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="px-4 py-2 rounded-full border border-[#DCE8FB] dark:border-[#24447A] text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
