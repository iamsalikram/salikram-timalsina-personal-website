import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { PageHero } from '../../components/Hero/PageHero';

export function CustomPage() {
  const { publicBundle, isPreviewMode } = useCms();
  const { pathname } = useLocation();

  const normalized = pathname.replace(/\/+$/, '') || '/';
  const matchedPage = publicBundle.pages.find((p) => {
    const pSlug = p.slug.replace(/\/+$/, '') || '/';
    return pSlug === normalized;
  });

  const isVisible =
    matchedPage &&
    (matchedPage.status === 'published' || (isPreviewMode && matchedPage.status !== 'hidden'));

  useEffect(() => {
    if (!isVisible || !matchedPage) return;
    if (matchedPage.seo.title) {
      document.title = matchedPage.seo.title;
    }
    if (matchedPage.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', matchedPage.seo.description);
    }
  }, [isVisible, matchedPage]);

  if (!isVisible || !matchedPage) {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-[#0878F9]">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#071A3A] dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[#4A5E7E] dark:text-[#A5BBE0]">
          The page you requested does not exist or is currently hidden.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center px-6 py-2.5 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-sm font-semibold transition-colors"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const orderedSections = [...matchedPage.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={matchedPage.hero.title || matchedPage.title}
        subtitle={matchedPage.hero.subtitle}
        quote={matchedPage.hero.quote}
        image={matchedPage.hero.image || matchedPage.featuredImage}
        imageAlt={matchedPage.hero.imageAlt || matchedPage.title}
        textAlign={matchedPage.hero.textAlign}
        imagePosition={matchedPage.hero.imagePosition}
      />

      {orderedSections.length > 0 ? (
        orderedSections.map((section) => <CmsSectionRenderer key={section.id} section={section} />)
      ) : (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-8 text-center text-sm text-[#516382] dark:text-[#96AED6]">
            This page has no visible sections yet. Add sections from the Admin Page Builder.
          </div>
        </section>
      )}
    </div>
  );
}
