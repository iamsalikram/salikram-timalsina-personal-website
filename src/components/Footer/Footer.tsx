import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { sanitizeUrl } from '../../cms/utils/sanitize';
import { contentService } from '../../services/contentService';
import { MountainLogo } from '../Brand/MountainLogo';
import { SocialGlyph } from '../Brand/SocialIcons';
import { SafeImage } from '../ImageWithFallback/SafeImage';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const { publicBundle } = useCms();
  const footer = publicBundle.footerConfig;

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const usefulLinks = useMemo(
    () =>
      [...footer.usefulLinks]
        .filter((l) => l.visible && !l.to.toLowerCase().startsWith('/admin'))
        .sort((a, b) => a.order - b.order),
    [footer.usefulLinks]
  );

  const legalLinks = useMemo(
    () =>
      [...footer.legalLinks]
        .filter((l) => l.visible)
        .sort((a, b) => a.order - b.order),
    [footer.legalLinks]
  );

  const visibleSocials = useMemo(
    () => [...publicBundle.socialLinks].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [publicBundle.socialLinks]
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Please enter your email address.' });
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const res = await contentService.subscribeNewsletter({ email: trimmed });
    setSubmitting(false);

    if (res.ok) {
      setEmail('');
      setFeedback({ type: 'success', text: res.message });
    } else {
      setFeedback({ type: 'error', text: res.message });
    }
  };

  return (
    <footer
      className="border-t border-white/10"
      style={{
        backgroundColor: footer.backgroundColor || '#00132F',
        color: footer.textColor || '#FFFFFF',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            footer.layoutColumns === '4-col' ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
          } gap-8 lg:gap-10 pb-9 border-b border-white/12`}
        >
          {/* Brand, Slogan & Short Intro */}
          <div className={`${footer.layoutColumns === '4-col' ? 'lg:col-span-3' : 'lg:col-span-4'} space-y-3.5`}>
            <div className="flex items-center gap-3">
              {footer.useCustomLogo && footer.footerLogo ? (
                <SafeImage
                  src={footer.footerLogo}
                  alt={footer.siteName}
                  className="h-10 w-auto max-w-[120px] object-contain shrink-0"
                />
              ) : (
                <MountainLogo variant="footer" className="h-10 w-16 shrink-0" />
              )}
              <div>
                <Link
                  to="/"
                  className="text-lg font-bold tracking-tight text-white hover:text-[#68ADFF] transition-colors"
                >
                  {footer.siteName}
                </Link>
                {footer.tagline && (
                  <p className="text-xs font-semibold text-[#FFB900] tracking-wider mt-0.5">
                    {footer.tagline}
                  </p>
                )}
              </div>
            </div>
            <p className="text-sm text-[#B8CAE6] leading-relaxed max-w-sm">
              {footer.intro}
            </p>
          </div>

          {/* Useful Links */}
          <div className={`${footer.layoutColumns === '4-col' ? 'lg:col-span-4' : 'lg:col-span-3'}`}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#94B0DB] mb-3.5">
              {footer.usefulLinksHeading}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {usefulLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    to={link.to}
                    className="text-[#DCE8FB] hover:text-[#FFB900] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Newsletter */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#94B0DB] mb-2.5">
                {footer.socialHeading}
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {visibleSocials.map((social) => (
                  <a
                    key={social.id}
                    href={sanitizeUrl(social.profileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow on ${social.platform}`}
                    title={social.platform}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#0878F9] text-white flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB900]"
                  >
                    <SocialGlyph name={social.iconName} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#94B0DB] mb-2">
                {footer.newsletterHeading}
              </h3>
              <form onSubmit={handleSubscribe} noValidate className="max-w-md">
                <div className="flex w-full rounded-full bg-white/8 border border-white/20 focus-within:border-[#0878F9] overflow-hidden">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                    placeholder={footer.newsletterPlaceholder}
                    aria-label="Newsletter email address"
                    className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-[#8FA8CC] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-label="Subscribe to newsletter"
                    className="px-5 py-2.5 bg-[#0878F9] hover:bg-[#0665D4] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <span>{footer.newsletterButtonLabel || 'Subscribe'}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
              {feedback && (
                <p
                  role="status"
                  className={`mt-2 text-xs flex items-center gap-1.5 ${
                    feedback.type === 'success' ? 'text-[#7CD992]' : 'text-[#FFB900]'
                  }`}
                >
                  {feedback.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span>{feedback.text}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Legal Links */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9BB2D4]">
          <p>{footer.copyrightText}</p>
          <div className="flex items-center gap-3 whitespace-nowrap">
            {legalLinks.map((link, idx) => (
              <React.Fragment key={link.id}>
                {idx > 0 && (
                  <span className="text-white/30" aria-hidden="true">
                    |
                  </span>
                )}
                <Link to={link.to} className="hover:text-white transition-colors">
                  {link.label}
                </Link>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Subtle Temporary Development Entry Point to Admin CMS */}
        {footer.showAdminEntryLink && (
          <div className="mt-4 pt-3 border-t border-white/6 flex justify-center">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium text-[#8FA8CC] hover:text-white bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
            >
              <Lock className="w-3 h-3 opacity-80" aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
          </div>
        )}
      </div>
    </footer>
  );
}
