import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';

export function TermsOfServicePage() {
  const { publicBundle } = useCms();
  const { legalContent, generalSettings, pages } = publicBundle;
  const page = pages.find((p) => p.slug === '/terms-of-service');

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <div className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 sm:p-10 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
          {legalContent.termsBadge}
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071A3A] dark:text-white">
          {legalContent.termsHeading}
        </h1>
        <p className="mt-2 text-xs text-[#516382] dark:text-[#96AED6]">
          Last updated: {legalContent.termsUpdated} • {generalSettings.siteUrl}
        </p>

        <div className="mt-6 space-y-5 text-sm sm:text-base text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
          {legalContent.termsNotice && (
            <div className="rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-4 text-xs sm:text-sm">
              <strong>Note:</strong> {legalContent.termsNotice}
            </div>
          )}

          {legalContent.termsSections.map((sec) => (
            <section key={sec.id}>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-2">{sec.heading}</h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}

          <section>
            <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-2">Inquiries</h2>
            <p>
              For permissions, collaborations, or questions, reach out via the{' '}
              <Link to="/contact" className="text-[#0878F9] hover:underline">
                Contact page
              </Link>{' '}
              or email{' '}
              <a
                href={`mailto:${generalSettings.contactEmail}`}
                className="text-[#0878F9] hover:underline"
              >
                {generalSettings.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E6EFFC] dark:border-[#1A3562] flex items-center justify-between text-sm">
          <Link to="/" className="font-semibold text-[#0878F9] hover:underline">
            ← Back to Home
          </Link>
          <Link to="/privacy-policy" className="font-semibold text-[#0878F9] hover:underline">
            Privacy Policy →
          </Link>
        </div>
      </div>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}
    </div>
  );
}

