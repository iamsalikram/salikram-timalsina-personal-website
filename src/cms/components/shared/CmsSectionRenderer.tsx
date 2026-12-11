import { ArrowRight, Calendar, Clock, FileText, MapPin, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../../../components/ImageWithFallback/SafeImage';
import { SocialShowcase } from '../../../components/SocialShowcase/SocialShowcase';
import { UpdatesTicker } from '../../../components/UpdatesTicker/UpdatesTicker';
import { useCms } from '../../CmsContext';
import type { CmsSection, CmsTextBlock } from '../../types';
import { sanitizeUrl } from '../../utils/sanitize';

const FONT_SIZE_MAP: Record<string, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl sm:text-3xl',
  '3xl': 'text-3xl sm:text-4xl',
};

const FONT_WEIGHT_MAP: Record<string, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
};

const LINE_SPACING_MAP: Record<string, string> = {
  tight: 'leading-snug',
  normal: 'leading-normal',
  relaxed: 'leading-relaxed',
  loose: 'leading-loose',
};

const ALIGN_MAP: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

function renderHeadingTag(
  level: CmsSection['headingLevel'],
  text: string,
  className: string,
  color?: string
) {
  const style = color ? { color } : undefined;
  switch (level) {
    case 'h1':
      return <h1 className={className} style={style}>{text}</h1>;
    case 'h2':
      return <h2 className={className} style={style}>{text}</h2>;
    case 'h3':
      return <h3 className={className} style={style}>{text}</h3>;
    case 'h4':
      return <h4 className={className} style={style}>{text}</h4>;
    case 'h5':
      return <h5 className={className} style={style}>{text}</h5>;
    case 'h6':
      return <h6 className={className} style={style}>{text}</h6>;
  }
}

function renderTextBlock(block: CmsTextBlock) {
  const cls = `${FONT_SIZE_MAP[block.fontSize] || 'text-base'} ${
    FONT_WEIGHT_MAP[block.fontWeight] || 'font-normal'
  } ${LINE_SPACING_MAP[block.lineSpacing] || 'leading-relaxed'} ${
    ALIGN_MAP[block.alignment] || 'text-left'
  }`;
  const style = block.color ? { color: block.color } : undefined;

  if (block.kind === 'subheading') {
    return renderHeadingTag(block.headingLevel || 'h3', block.text, `${cls} text-[#071A3A] dark:text-white`, block.color);
  }
  if (block.kind === 'quote') {
    return (
      <blockquote
        key={block.id}
        className={`${cls} font-serif-quote italic border-l-0 bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] rounded-xl px-4 py-3 text-[#071A3A] dark:text-[#E6EFFC]`}
        style={style}
      >
        “{block.text}”
      </blockquote>
    );
  }
  if (block.kind === 'highlight') {
    return (
      <p
        key={block.id}
        className={`${cls} px-3.5 py-2 rounded-xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] text-[#5C4100] dark:text-[#FFD873]`}
        style={style}
      >
        {block.text}
      </p>
    );
  }
  if (block.kind === 'caption') {
    return (
      <p key={block.id} className={`${cls} text-xs text-[#516382] dark:text-[#96AED6]`} style={style}>
        {block.text}
      </p>
    );
  }
  return (
    <p key={block.id} className={`${cls} text-[#172B4D] dark:text-[#D1E0FA]`} style={style}>
      {block.text}
    </p>
  );
}

export function CmsSectionRenderer({ section }: { section: CmsSection }) {
  const { publicBundle } = useCms();

  if (!section.visible) return null;

  if (section.type === 'updates-ticker') {
    return <UpdatesTicker />;
  }

  const bgClasses: Record<CmsSection['style']['background'], string> = {
    default: 'bg-transparent',
    white: 'bg-white dark:bg-[#040E21]',
    'soft-blue': 'bg-[#F1F7FF] dark:bg-[#07152E] border-y border-[#DCE8FB] dark:border-[#16305C]',
    navy: 'bg-[#071A3A] text-white',
    gradient:
      'bg-gradient-to-br from-[#DCEBFF] via-[#EAF3FF] to-[#F7FAFF] dark:from-[#07193B] dark:via-[#091E46] dark:to-[#040E21]',
    custom: '',
  };

  const padClasses: Record<CmsSection['style']['padding'], string> = {
    compact: 'py-6 sm:py-8',
    normal: 'py-10 sm:py-14',
    spacious: 'py-14 sm:py-20',
  };

  const customBgStyle =
    section.style.background === 'custom' && section.style.customBackgroundColor
      ? { backgroundColor: section.style.customBackgroundColor }
      : undefined;

  const isDarkSurface = section.style.background === 'navy';
  const alignCls = ALIGN_MAP[section.style.textAlign] || 'text-left';

  const publishedArticles = publicBundle.articles.filter((a) => a.status === 'published');
  const publishedVideos = publicBundle.videos.filter((v) => v.status === 'published');
  const publishedGallery = publicBundle.gallery.filter((g) => g.status === 'published' && g.visible);
  const publishedDocs = publicBundle.documents.filter((d) => d.status === 'published');

  const maxItems = section.showcaseConfig?.maxItems || 3;

  return (
    <section
      className={`${bgClasses[section.style.background]} ${padClasses[section.style.padding]}`}
      style={customBgStyle}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading & Text Header */}
        {(section.eyebrow || section.heading) && (
          <div className={`mb-6 ${alignCls}`}>
            {section.eyebrow && (
              <p
                className={`text-xs font-bold uppercase tracking-widest mb-1.5 ${
                  isDarkSurface ? 'text-[#FFB900]' : 'text-[#0878F9] dark:text-[#63AAFF]'
                }`}
              >
                {section.eyebrow}
              </p>
            )}
            {section.heading &&
              renderHeadingTag(
                section.headingLevel,
                section.heading,
                `${FONT_SIZE_MAP[section.headingSize] || 'text-2xl sm:text-3xl'} ${
                  FONT_WEIGHT_MAP[section.headingWeight] || 'font-bold'
                } tracking-tight text-balance ${
                  isDarkSurface ? 'text-white' : 'text-[#071A3A] dark:text-white'
                }`,
                section.headingColor || undefined
              )}
          </div>
        )}

        {/* Layout: Image & Text Split or Hero */}
        {(section.type === 'image-text' || section.type === 'hero' || section.images.length > 0) &&
        section.type !== 'image-gallery' ? (
          <div
            className={`grid grid-cols-1 ${
              section.images.length > 0 && section.style.layout !== '1-col'
                ? 'md:grid-cols-12 gap-8 items-center'
                : 'gap-6'
            }`}
          >
            <div
              className={`${
                section.images.length > 0 && section.style.layout !== '1-col'
                  ? section.style.imagePosition === 'left'
                    ? 'md:col-span-7 md:order-2'
                    : 'md:col-span-7'
                  : ''
              } space-y-4 ${alignCls}`}
            >
              {section.textBlocks.map((block) => (
                <div key={block.id}>{renderTextBlock(block)}</div>
              ))}

              {(section.buttons.length > 0 || section.links.length > 0) && (
                <div
                  className={`pt-2 flex flex-wrap items-center gap-3 ${
                    section.style.textAlign === 'center'
                      ? 'justify-center'
                      : section.style.textAlign === 'right'
                        ? 'justify-end'
                        : 'justify-start'
                  }`}
                >
                  {section.buttons.map((btn) => {
                    const url = sanitizeUrl(btn.url, '/');
                    const btnCls =
                      btn.variant === 'primary'
                        ? 'bg-[#0878F9] hover:bg-[#0665D4] text-white shadow-sm'
                        : btn.variant === 'secondary'
                          ? 'bg-[#FFB900] hover:bg-[#E5A700] text-[#071A3A]'
                          : 'border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0A1A36] text-[#071A3A] dark:text-white hover:border-[#0878F9]';
                    const isExternal = /^https?:\/\//i.test(url);
                    return isExternal || btn.openInNewTab ? (
                      <a
                        key={btn.id}
                        href={url}
                        target={btn.openInNewTab ? '_blank' : undefined}
                        rel={btn.openInNewTab ? 'noopener noreferrer' : undefined}
                        className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${btnCls}`}
                      >
                        <span>{btn.label}</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        key={btn.id}
                        to={url}
                        className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${btnCls}`}
                      >
                        <span>{btn.label}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    );
                  })}

                  {section.links.map((lnk) => {
                    const url = sanitizeUrl(lnk.url, '/');
                    return /^https?:\/\//i.test(url) ? (
                      <a
                        key={lnk.id}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-[#0878F9] hover:underline"
                      >
                        {lnk.label}
                      </a>
                    ) : (
                      <Link
                        key={lnk.id}
                        to={url}
                        className="text-sm font-semibold text-[#0878F9] hover:underline"
                      >
                        {lnk.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {section.images.length > 0 && (
              <div
                className={`${
                  section.style.layout !== '1-col'
                    ? section.style.imagePosition === 'left'
                      ? 'md:col-span-5 md:order-1'
                      : 'md:col-span-5'
                    : ''
                } space-y-3`}
              >
                {section.images.map((img) => (
                  <figure
                    key={img.id}
                    className="rounded-2xl overflow-hidden border border-[#DCE8FB] dark:border-[#1B3562] bg-white dark:bg-[#0A1A36] shadow-sm"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <SafeImage
                        src={img.url}
                        alt={img.alt || section.heading || 'Section visual'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {img.caption && (
                      <figcaption className="px-4 py-2 text-xs text-[#516382] dark:text-[#96AED6]">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className={`space-y-4 ${alignCls}`}>
            {section.textBlocks.map((block) => (
              <div key={block.id}>{renderTextBlock(block)}</div>
            ))}
            {section.buttons.length > 0 && (
              <div
                className={`pt-2 flex flex-wrap items-center gap-3 ${
                  section.style.textAlign === 'center'
                    ? 'justify-center'
                    : section.style.textAlign === 'right'
                      ? 'justify-end'
                      : 'justify-start'
                }`}
              >
                {section.buttons.map((btn) => {
                  const url = sanitizeUrl(btn.url, '/');
                  return (
                    <Link
                      key={btn.id}
                      to={url}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-sm font-semibold transition-colors"
                    >
                      <span>{btn.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Showcase Templates */}
        {section.type === 'image-gallery' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(section.images.length > 0
              ? section.images.map((im) => ({
                  id: im.id,
                  src: im.url,
                  alt: im.alt,
                  title: im.caption || section.heading,
                  location: '',
                }))
              : publishedGallery.slice(0, maxItems).map((g) => ({
                  id: g.id,
                  src: g.image,
                  alt: g.alt,
                  title: g.title,
                  location: g.location,
                }))
            ).map((item) => (
              <div
                key={item.id}
                className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#DCE8FB] dark:border-[#1B3562] bg-[#EAF2FE] dark:bg-[#0A1A36]"
              >
                <SafeImage src={item.src} alt={item.alt} className="w-full h-full object-cover" />
                {item.title && (
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent text-white">
                    <p className="text-xs font-bold">{item.title}</p>
                    {item.location && (
                      <p className="text-[11px] text-white/80 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#FFB900]" />
                        {item.location}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {(section.type === 'article-showcase' || section.type === 'featured-content') && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedArticles.slice(0, maxItems).map((art) => (
              <Link
                key={art.id}
                to={`/articles/${art.slug}`}
                className="group bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <SafeImage src={art.image} alt={art.imageAlt} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-bold uppercase text-[#0878F9]">{art.category}</p>
                  <h4 className="mt-1 font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9]">
                    {art.title}
                  </h4>
                  <div className="mt-2 flex items-center gap-2 text-xs text-[#516382] dark:text-[#96AED6]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{art.publishedAt}</span>
                    <span>•</span>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{art.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {section.type === 'video-showcase' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedVideos.slice(0, maxItems).map((vid) => (
              <Link
                key={vid.id}
                to={`/videos?q=${encodeURIComponent(vid.title)}`}
                className="group bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] overflow-hidden shadow-sm hover:shadow-md transition-all"
              >
                <div className="relative aspect-video overflow-hidden">
                  <SafeImage src={vid.thumbnail} alt={vid.thumbnailAlt} className="w-full h-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="w-10 h-10 rounded-full bg-white text-[#0878F9] flex items-center justify-center">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-bold uppercase text-[#0878F9]">{vid.category}</p>
                  <h4 className="mt-1 font-bold text-[#071A3A] dark:text-white">{vid.title}</h4>
                </div>
              </Link>
            ))}
          </div>
        )}

        {section.type === 'document-showcase' && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedDocs.slice(0, maxItems).map((doc) => (
              <Link
                key={doc.id}
                to={`/documents?q=${encodeURIComponent(doc.title)}`}
                className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 flex items-center gap-3.5 hover:border-[#0878F9] transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-[#071A3A] dark:text-white truncate">
                    {doc.title} ({doc.format})
                  </h4>
                  <p className="text-xs text-[#516382] dark:text-[#96AED6]">{doc.fileSize}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {section.type === 'social-showcase' && (
          <div className="mt-6 max-w-2xl">
            <SocialShowcase />
          </div>
        )}
      </div>
    </section>
  );
}
