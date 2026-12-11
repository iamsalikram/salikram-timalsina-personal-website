import { ExternalLink } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { SocialPlatformName } from '../../cms/types';
import { isSafeUrl, sanitizeUrl } from '../../cms/utils/sanitize';
import { SocialGlyph } from '../Brand/SocialIcons';
import { SafeImage } from '../ImageWithFallback/SafeImage';

function getPlatformAccent(platform: SocialPlatformName) {
  switch (platform) {
    case 'YouTube':
      return { bg: 'bg-[#FF0000]/12 dark:bg-[#FF0000]/20', text: 'text-[#DC2626] dark:text-[#FF6B6B]' };
    case 'Facebook':
      return { bg: 'bg-[#1877F2]/12 dark:bg-[#1877F2]/25', text: 'text-[#1877F2] dark:text-[#6BB0FF]' };
    case 'Instagram':
      return { bg: 'bg-[#E1306C]/12 dark:bg-[#E1306C]/22', text: 'text-[#D62976] dark:text-[#FF78A9]' };
    case 'TikTok':
      return { bg: 'bg-[#071A3A]/10 dark:bg-white/15', text: 'text-[#071A3A] dark:text-white' };
    default:
      return { bg: 'bg-[#0878F9]/12 dark:bg-[#0878F9]/25', text: 'text-[#0878F9] dark:text-[#63AAFF]' };
  }
}

export function SocialShowcase() {
  const { publicBundle } = useCms();
  const socialCfg = publicBundle.homeConfig.socialSection;
  if (!socialCfg.visible) return null;

  const showcaseItems = [...publicBundle.socialLinks]
    .filter((s) => s.visible && s.featuredOnHome)
    .sort((a, b) => a.order - b.order);

  if (showcaseItems.length === 0) return null;

  return (
    <aside
      aria-label={socialCfg.heading || 'Connect With Me'}
      className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm p-5 sm:p-6 flex flex-col justify-between"
    >
      <div>
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#0878F9]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold tracking-tight text-[#071A3A] dark:text-white">
              {socialCfg.heading || 'Connect With Me'}
            </h2>
          </div>
        </div>

        {socialCfg.description && (
          <p className="text-xs text-[#516382] dark:text-[#96AED6] mb-3.5 leading-relaxed">
            {socialCfg.description}
          </p>
        )}

        {/* Social Platform Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {showcaseItems.map((item) => {
            const accent = getPlatformAccent(item.platform);
            const hasSafeEmbed = Boolean(item.embedUrl && isSafeUrl(item.embedUrl));

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#F7FAFF] dark:bg-[#0D2042] border border-[#E1ECFC] dark:border-[#1A3562] p-3.5 hover:border-[#0878F9]/60 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl ${accent.bg} ${accent.text} flex items-center justify-center shrink-0`}
                    >
                      <SocialGlyph name={item.iconName} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#071A3A] dark:text-white leading-tight">
                        {item.platform}
                      </h3>
                      <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                        {item.handle}
                      </p>
                    </div>
                  </div>

                  <a
                    href={sanitizeUrl(item.profileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-[#132B57] border border-[#DCE8FB] dark:border-[#244682] hover:bg-[#0878F9] hover:text-white hover:border-[#0878F9] text-[11px] font-bold text-[#071A3A] dark:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{item.ctaLabel || 'Follow'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {hasSafeEmbed ? (
                  <div className="mt-3 rounded-xl overflow-hidden border border-[#DCE8FB] dark:border-[#1B3562] aspect-video bg-black">
                    <iframe
                      src={item.embedUrl}
                      title={`${item.platform} official embed`}
                      className="w-full h-full border-0"
                      loading="lazy"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="mt-2.5">
                    <p className="text-xs text-[#4A5E7E] dark:text-[#A5BBE0] leading-relaxed">
                      {item.activitySummary}
                    </p>
                    {item.previewImage && (item.previewLabel || item.profileName) && (
                      <a
                        href={sanitizeUrl(item.profileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 flex items-center gap-2.5 p-1.5 rounded-xl bg-white dark:bg-[#0A1A36] border border-[#E4EEFB] dark:border-[#1A3562] hover:border-[#0878F9] transition-colors"
                      >
                        <div className="w-12 h-9 rounded-lg overflow-hidden shrink-0">
                          <SafeImage
                            src={item.previewImage}
                            alt={item.previewLabel || item.profileName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#071A3A] dark:text-[#DCE8FB] line-clamp-1">
                          {item.previewLabel || item.profileName}
                        </span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
