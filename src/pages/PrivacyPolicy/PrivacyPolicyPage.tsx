import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';

export function PrivacyPolicyPage() {
  const { publicBundle } = useCms();
  const { legalContent, generalSettings, pages } = publicBundle;
  const page = pages.find((p) => p.slug === '/privacy-policy');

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
          {legalContent.privacyBadge}
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#071A3A] dark:text-white">
          {legalContent.privacyHeading}
        </h1>
        <p className="mt-2 text-xs text-[#516382] dark:text-[#96AED6]">
          Last updated: {legalContent.privacyUpdated} • {generalSettings.siteUrl}
        </p>

        <div className="mt-6 space-y-5 text-sm sm:text-base text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
          {legalContent.privacyNotice && (
            <div className="rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-4 text-xs sm:text-sm">
              <strong>Note:</strong> {legalContent.privacyNotice}
            </div>
          )}

          {legalContent.privacySections.map((sec) => (
            <section key={sec.id}>
              <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-2">{sec.heading}</h2>
              <p className="whitespace-pre-line">{sec.body}</p>
            </section>
          ))}

          <section>
            <h2 className="text-lg font-bold text-[#071A3A] dark:text-white mb-2">Contact</h2>
            <p>
              For questions regarding this privacy policy, please contact{' '}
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
          <Link to="/terms-of-service" className="font-semibold text-[#0878F9] hover:underline">
            Terms of Service →
          </Link>
        </div>
      </div>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}
    </div>
  );
}

