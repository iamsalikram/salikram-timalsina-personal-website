import { useState } from 'react';
import {
  Camera,
  ChevronRight,
  ExternalLink,
  FileText,
  Film,
  FolderDown,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import type { CmsTickerItem } from '../../cms/types';
import { sanitizeUrl } from '../../cms/utils/sanitize';

export function UpdatesTicker() {
  const { publicBundle } = useCms();
  const [paused, setPaused] = useState(false);

  const tickerCfg = publicBundle.homeConfig.ticker;
  if (!tickerCfg.visible) return null;

  const activeItems = [...publicBundle.updatesTicker]
    .filter((item) => item.active)
    .sort((a, b) => a.order - b.order);

  if (activeItems.length === 0) return null;

  const renderIcon = (kind: CmsTickerItem['kind']) => {
    switch (kind) {
      case 'article':
        return <FileText className="w-3.5 h-3.5 text-[#0878F9] dark:text-[#63AAFF] shrink-0" />;
      case 'video':
        return <Film className="w-3.5 h-3.5 text-[#E11D48] dark:text-[#FB7185] shrink-0" />;
      case 'gallery':
        return <Camera className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0" />;
      case 'document':
        return <FolderDown className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24] shrink-0" />;
      default:
        return <ExternalLink className="w-3.5 h-3.5 text-[#0878F9] dark:text-[#63AAFF] shrink-0" />;
    }
  };

  const trackItems = [...activeItems, ...activeItems];

  const surfaceClass =
    tickerCfg.appearance === 'navy'
      ? 'bg-[#071A3A] border-b border-[#173361] text-white'
      : tickerCfg.appearance === 'gold-accent'
      ? 'bg-[#FFF8E6] dark:bg-[#221A06] border-b border-[#FFE08A] dark:border-[#6B4E0C]'
      : 'bg-[#EAF2FE] dark:bg-[#081A38] border-b border-[#D2E3FC] dark:border-[#173361]';

  const linkTextClass =
    tickerCfg.appearance === 'navy'
      ? 'text-[#DCE8FB] hover:text-[#FFB900]'
      : 'text-[#071A3A] dark:text-[#DCE8FB] hover:text-[#0878F9] dark:hover:text-[#68ADFF]';

  return (
    <div aria-label="Latest updates" className={`${surfaceClass} ticker-container`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center gap-3">
        {/* Compact Label */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0878F9] text-white text-[11px] font-bold tracking-wide shrink-0">
          <Sparkles className="w-3 h-3 text-[#FFB900]" />
          <span>{tickerCfg.badgeLabel || 'Updates'}</span>
        </div>

        {/* Scrolling Track */}
        <div className="relative flex-1 overflow-hidden">
          <div
            className={`animate-ticker items-center gap-8 ${paused ? 'animate-ticker-paused' : ''}`}
            style={{ animationDuration: `${tickerCfg.speedSeconds || 34}s` }}
          >
            {trackItems.map((item, idx) => {
              const isExternal = /^https?:\/\//i.test(item.route);
              if (isExternal) {
                return (
                  <a
                    key={`${item.id}-${idx}`}
                    href={sanitizeUrl(item.route)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 pr-4 ${linkTextClass}`}
                  >
                    {renderIcon(item.kind)}
                    <span>{item.text}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </a>
                );
              }
              return (
                <Link
                  key={`${item.id}-${idx}`}
                  to={item.route || '/'}
                  className={`inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 pr-4 ${linkTextClass}`}
                >
                  {renderIcon(item.kind)}
                  <span>{item.text}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Pause / Resume Control */}
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? 'Resume updates ticker' : 'Pause updates ticker'}
          title={paused ? 'Resume updates' : 'Pause updates'}
          className="w-7 h-7 rounded-full bg-white/80 dark:bg-[#0E2247] border border-[#CFE0FB] dark:border-[#21427B] text-[#071A3A] dark:text-white flex items-center justify-center hover:border-[#0878F9] transition-colors cursor-pointer shrink-0"
        >
          {paused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
}
