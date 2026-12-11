import { CrownAccent } from '../Brand/DecorativeAccents';
import { SafeImage } from '../ImageWithFallback/SafeImage';
import type { TextAlign } from '../../cms/types';

interface PageHeroProps {
  title: string;
  subtitle: string;
  quote: string;
  image: string;
  imageAlt: string;
  textAlign?: TextAlign;
  imagePosition?: 'left' | 'right';
}

export function PageHero({
  title,
  subtitle,
  quote,
  image,
  imageAlt,
  textAlign = 'left',
  imagePosition = 'right',
}: PageHeroProps) {
  const alignClass =
    textAlign === 'center'
      ? 'text-center items-center'
      : textAlign === 'right'
      ? 'text-right items-end'
      : 'text-left items-start';

  const textColOrder = imagePosition === 'left' ? 'md:order-2' : 'md:order-1';
  const imageColOrder = imagePosition === 'left' ? 'md:order-1 md:justify-start' : 'md:order-2 md:justify-end';

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#DCEBFF] via-[#EAF3FF] to-[#F6FAFF] dark:from-[#07193B] dark:via-[#081C40] dark:to-[#040E21] border-b border-[#DCE8FB] dark:border-[#16305C]">
      {/* Subtle atmospheric Himalayan mountain ridge SVG layer behind content */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 w-full h-44 sm:h-52 pointer-events-none opacity-45 dark:opacity-25"
        aria-hidden="true"
      >
        <path
          d="M0,260 L0,165 L120,120 L240,158 L390,82 L540,145 L710,70 L880,140 L1030,90 L1210,150 L1350,105 L1440,138 L1440,260 Z"
          className="fill-[#BDD7FB] dark:fill-[#112B5B]"
        />
        <path
          d="M0,260 L0,205 L180,170 L320,202 L480,155 L640,198 L820,148 L990,192 L1190,162 L1340,198 L1440,180 L1440,260 Z"
          className="fill-[#9DC1F6] dark:fill-[#0C2147]"
        />
      </svg>

      <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Text column: Heading + Crown + Subtitle + Quote */}
          <div className={`md:col-span-6 lg:col-span-6 z-10 flex flex-col ${alignClass} ${textColOrder}`}>
            <div className="inline-flex items-start gap-2 relative">
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#071A3A] dark:text-white leading-tight">
                {title}
              </h1>
              <CrownAccent className="w-8 h-6 sm:w-9 sm:h-7 -mt-2 rotate-12 shrink-0" />
            </div>

            {subtitle && (
              <p className="mt-2 text-xs sm:text-sm font-bold tracking-[0.22em] text-[#172B4D] dark:text-[#A9C2E8] uppercase">
                {subtitle}
              </p>
            )}

            {quote && (
              <blockquote className="mt-4 flex items-start gap-2 max-w-md">
                <span
                  className="font-serif-quote text-4xl leading-none text-[#FFB900] select-none -mt-1"
                  aria-hidden="true"
                >
                  “
                </span>
                <p className="font-serif-quote italic text-lg sm:text-xl font-medium text-[#071A3A] dark:text-[#EBF3FF] leading-snug">
                  {quote}
                </p>
              </blockquote>
            )}
          </div>

          {/* Image column: Subject photo blended into Himalayan scenery */}
          {image && (
            <div className={`md:col-span-6 lg:col-span-6 flex justify-center ${imageColOrder}`}>
              <div className="relative w-full max-w-[440px] h-48 sm:h-56 lg:h-60 rounded-2xl overflow-hidden shadow-lg shadow-[#071A3A]/15 border border-white/60 dark:border-[#244785]">
                <SafeImage
                  src={image}
                  alt={imageAlt || title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#DCEBFF]/30 via-transparent to-transparent dark:from-[#07193B]/35"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
