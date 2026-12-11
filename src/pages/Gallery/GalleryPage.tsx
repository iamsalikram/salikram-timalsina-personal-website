import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { PageHero } from '../../components/Hero/PageHero';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';

export function GalleryPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'gallery');
  const [searchParams, setSearchParams] = useSearchParams();

  const visiblePhotos = useMemo(
    () =>
      [...publicBundle.gallery]
        .filter((p) => p.visible && p.status === 'published')
        .sort((a, b) => a.order - b.order),
    [publicBundle.gallery]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    visiblePhotos.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [visiblePhotos]);

  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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
  }, [searchParams, categories]);

  const filteredPhotos = useMemo(() => {
    return selectedCategory === 'All'
      ? visiblePhotos
      : visiblePhotos.filter((p) => p.category === selectedCategory);
  }, [visiblePhotos, selectedCategory]);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setLightboxIndex(null);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const handlePrev = useCallback(() => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
  }, [lightboxIndex, filteredPhotos.length]);

  const handleNext = useCallback(() => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length);
  }, [lightboxIndex, filteredPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handlePrev, handleNext]);

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;
  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'Gallery'}
        subtitle={page?.hero.subtitle || 'CAPTURE • EXPLORE • SHARE'}
        quote={page?.hero.quote || 'Moments that inspire forever.'}
        image={page?.hero.image || '/images/hero-gallery-camera.png'}
        imageAlt={page?.hero.imageAlt || 'DSLR camera resting on a rock overlooking Himalayan peaks'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <SectionHeading
          title="My Gallery"
          linkLabel={selectedCategory !== 'All' ? 'View All' : undefined}
          onLinkClick={selectedCategory !== 'All' ? () => handleCategorySelect('All') : undefined}
        />

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAF2FE] dark:bg-[#0B1D3F] border border-[#DCE8FB] dark:border-[#193360] mb-6 w-fit max-w-full">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategorySelect(category)}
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

        {/* Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredPhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#EAF2FE] dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
            >
              <SafeImage
                src={photo.image}
                alt={photo.alt || photo.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#00132F]/85 via-[#00132F]/15 to-transparent opacity-90 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3.5">
                <p className="text-sm font-bold text-white leading-tight">{photo.title}</p>
                <p className="text-[11px] text-white/80 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#FFB900]" />
                  <span>{photo.location}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}

      {/* Lightbox Viewer */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${activePhoto.title}`}
          className="fixed inset-0 z-50 bg-[#000D22]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#071630] border border-white/15 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div className="text-xs sm:text-sm text-[#B4C9EA] tabular-nums">
                Photo {lightboxIndex + 1} of {filteredPhotos.length} • {activePhoto.category}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-black flex items-center justify-center">
              <SafeImage
                src={activePhoto.image}
                alt={activePhoto.alt || activePhoto.title}
                loading="eager"
                className="w-full h-full object-contain"
              />

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#0878F9] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#0878F9] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{activePhoto.title}</h3>
                <p className="text-xs sm:text-sm text-[#BDD0EE] mt-0.5">
                  {activePhoto.caption || activePhoto.description}
                </p>
              </div>
              <div className="text-xs text-[#9BB4DC] space-y-1 shrink-0 sm:text-right">
                <p className="flex items-center sm:justify-end gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FFB900]" />
                  <span>{activePhoto.location}</span>
                </p>
                <p className="flex items-center sm:justify-end gap-1.5 tabular-nums">
                  <Camera className="w-3.5 h-3.5 text-[#63AAFF]" />
                  <span>{activePhoto.cameraMeta}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
