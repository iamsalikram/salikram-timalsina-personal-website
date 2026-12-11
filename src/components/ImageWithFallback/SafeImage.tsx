import { useEffect, useState } from 'react';
import { Mountain } from 'lucide-react';
import { useResolvedMediaUrl } from '../../cms/CmsContext';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({ src, alt, className = '', loading = 'lazy' }: SafeImageProps) {
  const resolvedSrc = useResolvedMediaUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (hasError || !src || (src.startsWith('idb://') && !resolvedSrc)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF3FF] to-[#D4E6FF] dark:from-[#0E2347] dark:to-[#132E5B] text-[#0878F9] dark:text-[#6EB2FF] p-4 text-center ${className}`}
      >
        <Mountain className="w-8 h-8 mb-1.5 opacity-80" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px] text-[#071A3A]/75 dark:text-white/75">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
