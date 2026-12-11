import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Share2,
  User,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { sanitizeUrl } from '../../cms/utils/sanitize';
import { SocialGlyph } from '../../components/Brand/SocialIcons';
import { PageHero } from '../../components/Hero/PageHero';
import { contentService } from '../../services/contentService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'contact');
  const contact = publicBundle.contactContent;
  const general = publicBundle.generalSettings;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  const contactSocials = useMemo(
    () => [...publicBundle.socialLinks].filter((s) => s.visible).sort((a, b) => a.order - b.order),
    [publicBundle.socialLinks]
  );

  const validate = () => {
    const next: { name?: string; email?: string; message?: string } = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!validate()) return;

    setSubmitting(true);
    const result = await contentService.submitContactForm({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    setSubmitting(false);

    if (result.ok) {
      setStatus({ type: 'success', text: result.message });
      setName('');
      setEmail('');
      setMessage('');
      setErrors({});
    } else {
      setStatus({ type: 'error', text: result.message });
    }
  };

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'Contact'}
        subtitle={page?.hero.subtitle || 'GET IN TOUCH'}
        quote={page?.hero.quote || "Let's Connect and Grow Together."}
        image={page?.hero.image || '/images/hero-contact-stupa.png'}
        imageAlt={page?.hero.imageAlt || 'Traditional Nepalese stupa framed by snowy Himalayan mountain peaks'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column: Send a Message */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#071A3A] dark:text-white mb-5">
              {contact.formHeading || 'Send a Message'}
            </h2>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="sr-only">
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#0878F9] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your Name"
                    className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#F4F8FF] dark:bg-[#0E2247] border text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:ring-2 focus:ring-[#0878F9]/20 ${
                      errors.name
                        ? 'border-red-500'
                        : 'border-[#DCE8FB] dark:border-[#1E3A6E] focus:border-[#0878F9]'
                    }`}
                  />
                </div>
                {errors.name && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="contact-email" className="sr-only">
                  Your Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#0878F9] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="Your Email"
                    className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#F4F8FF] dark:bg-[#0E2247] border text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:ring-2 focus:ring-[#0878F9]/20 ${
                      errors.email
                        ? 'border-red-500'
                        : 'border-[#DCE8FB] dark:border-[#1E3A6E] focus:border-[#0878F9]'
                    }`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">
                  Your Message
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-[#0878F9] absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Your Message"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F8FF] dark:bg-[#0E2247] border text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:ring-2 focus:ring-[#0878F9]/20 resize-y ${
                      errors.message
                        ? 'border-red-500'
                        : 'border-[#DCE8FB] dark:border-[#1E3A6E] focus:border-[#0878F9]'
                    }`}
                  />
                </div>
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.message}</p>
                )}
              </div>

              {status && (
                <div
                  role="status"
                  className={`rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2 ${
                    status.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                  }`}
                >
                  {status.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0878F9] hover:bg-[#0665D4] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>{submitting ? 'Sending...' : contact.submitLabel || 'Send Message'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right Column: Contact Info */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#071A3A] dark:text-white mb-6">
              {contact.infoHeading || 'Contact Info'}
            </h2>

            <div className="space-y-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#071A3A] dark:text-white">
                    {contact.emailLabel || 'Email'}
                  </p>
                  <a
                    href={`mailto:${general.contactEmail}`}
                    className="text-sm text-[#4A5E7E] dark:text-[#A5BBE0] hover:text-[#0878F9] transition-colors break-all"
                  >
                    {general.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#071A3A] dark:text-white">
                    {contact.locationLabel || 'Location'}
                  </p>
                  <p className="text-sm text-[#4A5E7E] dark:text-[#A5BBE0]">{general.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#071A3A] dark:text-white mb-2.5">
                    {contact.socialHeading || 'Follow Me'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {contactSocials.map((social) => (
                      <a
                        key={social.id}
                        href={sanitizeUrl(social.profileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Follow on ${social.platform}`}
                        title={social.platform}
                        className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#112954] border border-[#DCE8FB] dark:border-[#21427B] text-[#071A3A] dark:text-white hover:bg-[#0878F9] hover:text-white hover:border-[#0878F9] flex items-center justify-center transition-colors"
                      >
                        <SocialGlyph name={social.iconName} className="w-4 h-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}
    </div>
  );
}
