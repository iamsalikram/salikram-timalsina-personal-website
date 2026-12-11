import { Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../ImageWithFallback/SafeImage';

interface ContentCardProps {
  to: string;
  title: string;
  image: string;
  imageAlt: string;
  publishedAt: string;
  readTime: string;
  excerpt?: string;
  category?: string;
}

export function ContentCard({
  to,
  title,
  image,
  imageAlt,
  publishedAt,
  readTime,
  excerpt,
  category,
}: ContentCardProps) {
  return (
    <Link
      to={to}
      className="group flex flex-col bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
    >
      <div className="aspect-[16/8] w-full overflow-hidden bg-[#EAF2FE] dark:bg-[#10264D]">
        <SafeImage
          src={image}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          {category && (
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#0878F9] dark:text-[#63AAFF] mb-1">
              {category}
            </p>
          )}
          <h3 className="text-[15px] sm:text-base font-bold text-[#071A3A] dark:text-white group-hover:text-[#0878F9] dark:group-hover:text-[#63AAFF] transition-colors leading-snug text-balance">
            {title}
          </h3>
          {excerpt && (
            <p className="mt-1.5 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0] line-clamp-2 leading-relaxed">
              {excerpt}
            </p>
          )}
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#EDF3FD] dark:border-[#162F59] flex items-center gap-2 text-xs text-[#5A6D8C] dark:text-[#96AED6] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#5A6D8C] dark:text-[#7DA4E0]" />
            <span>{publishedAt}</span>
          </span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#5A6D8C] dark:text-[#7DA4E0]" />
            <span>{readTime}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
