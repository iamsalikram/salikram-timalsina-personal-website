import { useEffect, useState } from 'react';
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

function isVideoEmbedUrl(url: string): boolean {
  return /youtube\.com|youtu\.be|vimeo\.com/i.test(url);
}

export function SocialShowcase() {
  const { publicBundle } = useCms();
  const socialCfg = publicBundle.homeConfig.socialSection;
  const [selectedEmbedId, setSelectedEmbedId] = useState<string>('');

  const showcaseItems = [...publicBundle.socialLinks]
    .filter((s) => s.visible && s.featuredOnHome)
    .sort((a, b) => a.order - b.order);

  const embeddedItems = showcaseItems.filter((item) =>
    Boolean(item.embedUrl && isSafeUrl(item.embedUrl))
  );

  useEffect(() => {
    if (embeddedItems.length === 0) {
      if (selectedEmbedId) setSelectedEmbedId('');
      return;
    }
    if (!embeddedItems.some((item) => item.id === selectedEmbedId)) {
      setSelectedEmbedId(embeddedItems[0].id);
    }
  }, [embeddedItems, selectedEmbedId]);

  if (!socialCfg.visible || showcaseItems.length === 0) return null;

  const activeEmbed =
    embeddedItems.find((item) => item.id === selectedEmbedId) || embeddedItems[0] || null;
  const hasEmbeds = Boolean(activeEmbed);

  return (
    <aside
      aria-label={socialCfg.heading || 'Connect With Me'}
      className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm p-5 sm:p-6"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-5 rounded-full bg-[#0878F9] shrink-0" aria-hidden="true" />
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#071A3A] dark:text-white truncate">
            {socialCfg.heading || 'Connect With Me'}
          </h2>
        </div>
        <span className="text-xs font-medium text-[#516382] dark:text-[#96AED6] tabular-nums whitespace-nowrap shrink-0">
          {showcaseItems.length} {showcaseItems.length === 1 ? 'channel' : 'channels'}
        </span>
      </div>

      {socialCfg.description && (
        <p className="text-xs sm:text-[13px] text-[#516382] dark:text-[#96AED6] mb-4 leading-relaxed">
          {socialCfg.description}
        </p>
      )}

      {/* Controlled Embedded Social Feed Container (when an embed URL is configured in CMS) */}
      {activeEmbed && (
        <div className="mb-4 rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] bg-[#F7FAFF] dark:bg-[#0D2042] overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-[#E1ECFC] dark:border-[#1A3562] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {(() => {
                const accent = getPlatformAccent(activeEmbed.platform);
                return (
                  <span
                    className={`w-7 h-7 rounded-lg ${accent.bg} ${accent.text} flex items-center justify-center shrink-0`}
                  >
                    <SocialGlyph name={activeEmbed.iconName} className="w-3.5 h-3.5" />
                  </span>
                );
              })()}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#071A3A] dark:text-white leading-tight truncate">
                  {activeEmbed.platform} Feed
                </p>
                <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                  {activeEmbed.handle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {embeddedItems.length > 1 && (
                <div
                  className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562]"
                  role="tablist"
                  aria-label="Select embedded social feed"
                >
                  {embeddedItems.map((item) => {
                    const isSelected = item.id === activeEmbed.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedEmbedId(item.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-[#0878F9] text-white'
                            : 'text-[#516382] dark:text-[#96AED6] hover:text-[#071A3A] dark:hover:text-white'
                        }`}
                      >
                        {item.platform}
                      </button>
                    );
                  })}
                </div>
              )}

              <a
                href={sanitizeUrl(activeEmbed.profileUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#132B57] border border-[#DCE8FB] dark:border-[#244682] hover:bg-[#0878F9] hover:text-white hover:border-[#0878F9] text-[11px] font-bold text-[#071A3A] dark:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div
            className={
              isVideoEmbedUrl(activeEmbed.embedUrl)
                ? 'w-full aspect-video max-h-[280px] bg-black overflow-hidden'
                : 'w-full h-[260px] sm:h-[280px] bg-white dark:bg-[#07152E] overflow-hidden'
            }
          >
            <iframe
              key={activeEmbed.id}
              src={activeEmbed.embedUrl}
              title={`${activeEmbed.platform} official embed`}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Social Platform Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {showcaseItems.map((item) => {
          const accent = getPlatformAccent(item.platform);

          return (
            <div
              key={item.id}
              className="rounded-2xl bg-[#F7FAFF] dark:bg-[#0D2042] border border-[#E1ECFC] dark:border-[#1A3562] p-3.5 sm:p-4 hover:border-[#0878F9]/60 transition-colors flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl ${accent.bg} ${accent.text} flex items-center justify-center shrink-0`}
                  >
                    <SocialGlyph name={item.iconName} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#071A3A] dark:text-white leading-tight truncate">
                      {item.platform}
                    </h3>
                    <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                      {item.handle}
                    </p>
                  </div>
                </div>

                {!hasEmbeds && (
                  <>
                    <p className="mt-2.5 text-xs text-[#4A5E7E] dark:text-[#A5BBE0] leading-relaxed line-clamp-2">
                      {item.activitySummary}
                    </p>

                    {item.previewImage && (item.previewLabel || item.profileName) && (
                      <a
                        href={sanitizeUrl(item.profileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 flex items-center gap-2.5 p-1.5 rounded-xl bg-white dark:bg-[#0A1A36] border border-[#E4EEFB] dark:border-[#1A3562] hover:border-[#0878F9] transition-colors"
                      >
                        <div className="w-11 h-8 rounded-lg overflow-hidden shrink-0">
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
                  </>
                )}
              </div>

              <div className="pt-2.5 border-t border-[#E4EEFB] dark:border-[#193360] flex items-center justify-between gap-2">
                {hasEmbeds ? (
                  <span className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                    {item.activitySummary}
                  </span>
                ) : item.profileName && item.profileName !== item.platform ? (
                  <span className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                    {item.profileName}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                    Official profile
                  </span>
                )}
                <a
                  href={sanitizeUrl(item.profileUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white dark:bg-[#132B57] border border-[#DCE8FB] dark:border-[#244682] hover:bg-[#0878F9] hover:text-white hover:border-[#0878F9] text-[11px] font-bold text-[#071A3A] dark:text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
                >
                  <span>{item.ctaLabel || 'Follow'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
