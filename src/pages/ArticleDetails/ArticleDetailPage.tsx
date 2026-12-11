import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, CheckCircle2, Clock, MapPin, Share2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { sanitizeRichHtml } from '../../cms/utils/sanitize';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { SocialGlyph } from '../../components/Brand/SocialIcons';
import { ContentCard } from '../../components/Cards/ContentCard';
import { SafeImage } from '../../components/ImageWithFallback/SafeImage';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { publicBundle, isPreviewMode } = useCms();
  const [copied, setCopied] = useState(false);

  const publishedPool = publicBundle.articles.filter(
    (item) => item.status === 'published' || isPreviewMode
  );
  const article = publishedPool.find((item) => item.slug === slug);

  useEffect(() => {
    if (!article) return;
    if (article.seo.title) document.title = article.seo.title;
    if (article.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', article.seo.description);
    }
  }, [article]);

  if (!article) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#071A3A] dark:text-white">Article Not Found</h1>
        <p className="mt-2 text-sm text-[#516382] dark:text-[#96AED6]">
          The article you are looking for may have moved or is currently a draft.
        </p>
        <Link
          to="/articles"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0878F9] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles</span>
        </Link>
      </div>
    );
  }

  const relatedArticles = publishedPool.filter((item) => item.id !== article.id).slice(0, 3);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const sanitizedHtml = article.contentHtml ? sanitizeRichHtml(article.contentHtml) : '';

  return (
    <article className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs sm:text-sm text-[#516382] dark:text-[#96AED6] mb-5 min-w-0"
      >
        <Link to="/" className="hover:text-[#0878F9] shrink-0">
          Home
        </Link>
        <span aria-hidden="true" className="shrink-0">/</span>
        <Link to="/articles" className="hover:text-[#0878F9] shrink-0">
          Articles
        </Link>
        <span aria-hidden="true" className="shrink-0">/</span>
        <span className="text-[#071A3A] dark:text-white font-medium truncate min-w-0">{article.title}</span>
      </nav>

      <div className="bg-white dark:bg-[#0A1A36] rounded-3xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm overflow-hidden">
        <div className="aspect-[16/7] w-full bg-[#EAF2FE] dark:bg-[#10264D]">
          <SafeImage
            src={article.image}
            alt={article.imageAlt || article.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#516382] dark:text-[#96AED6]">
            <span className="font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
              {article.category}
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-4 h-4" />
              <span>{article.publishedAt}</span>
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4" />
              <span>{article.readTime}</span>
            </span>
            {article.location && (
              <>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#0878F9]" />
                  <span>{article.location}</span>
                </span>
              </>
            )}
          </div>

          <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#071A3A] dark:text-white leading-tight text-balance">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="mt-2 text-lg text-[#516382] dark:text-[#96AED6] font-medium">
              {article.subtitle}
            </p>
          )}

          <p className="mt-3 text-base text-[#4A5E7E] dark:text-[#B0C5E8] leading-relaxed">
            By <strong className="text-[#071A3A] dark:text-white">{article.author}</strong> — {article.excerpt}
          </p>

          {article.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F1F7FF] dark:bg-[#0D2145] text-[#516382] dark:text-[#96AED6]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <hr className="my-6 border-[#E6EFFC] dark:border-[#1A3562]" />

          {sanitizedHtml ? (
            <div
              className="cms-rich-content text-[15px] sm:text-base text-[#172B4D] dark:text-[#D7E4FA]"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className="space-y-4 text-[15px] sm:text-base text-[#172B4D] dark:text-[#D7E4FA] leading-7">
              {article.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          )}

          {article.keyTakeaways && article.keyTakeaways.length > 0 && (
            <div className="mt-8 rounded-2xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#071A3A] dark:text-white mb-3">
                Key Takeaways
              </h2>
              <ul className="space-y-2">
                {article.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#172B4D] dark:text-[#D1E0FA]">
                    <CheckCircle2 className="w-4 h-4 text-[#0878F9] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[#E6EFFC] dark:border-[#1A3562] flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/articles"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878F9] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Articles</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#516382] dark:text-[#96AED6] mr-1">Share:</span>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Facebook"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#112954] text-[#071A3A] dark:text-white hover:bg-[#0878F9] hover:text-white flex items-center justify-center transition-colors"
              >
                <SocialGlyph name="Facebook" className="w-4 h-4" />
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#112954] text-[#071A3A] dark:text-white hover:bg-[#0878F9] hover:text-white flex items-center justify-center transition-colors"
              >
                <SocialGlyph name="LinkedIn" className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F1F7FF] dark:bg-[#112954] border border-[#DCE8FB] dark:border-[#21427B] text-xs font-semibold text-[#071A3A] dark:text-white hover:border-[#0878F9] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 text-[#0878F9]" />}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <SectionHeading title="Related Articles" linkLabel="View All" linkTo="/articles" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {relatedArticles.map((item) => (
            <ContentCard
              key={item.id}
              to={`/articles/${item.slug}`}
              title={item.title}
              image={item.image}
              imageAlt={item.imageAlt || item.title}
              publishedAt={item.publishedAt}
              readTime={item.readTime}
              category={item.category}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
