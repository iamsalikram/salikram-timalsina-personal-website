import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CrownAccent({ className = 'w-9 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 38L12 16L25 27L34 8L43 27L56 16L54 38H8Z"
        stroke="#FFB900"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 43H52"
        stroke="#FFB900"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="14" r="2.2" fill="#FFB900" />
      <circle cx="34" cy="6" r="2.5" fill="#FFB900" />
      <circle cx="56" cy="14" r="2.2" fill="#FFB900" />
    </svg>
  );
}

export function GoldenSwoosh({ className = 'w-28 h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3 10C42 3 94 2 137 11"
        stroke="#FFB900"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface SectionHeadingProps {
  title: string;
  linkLabel?: string;
  linkTo?: string;
  onLinkClick?: () => void;
}

export function SectionHeading({ title, linkLabel, linkTo, onLinkClick }: SectionHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-5">
      <div className="flex items-center gap-2.5">
        <span className="w-1.5 h-6 rounded-full bg-[#0878F9] shrink-0" aria-hidden="true" />
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#071A3A] dark:text-white">
          {title}
        </h2>
      </div>
      {linkLabel && linkTo ? (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878F9] hover:text-[#0662CC] dark:text-[#4CA1FF] dark:hover:text-[#7BB8FF] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      ) : linkLabel && onLinkClick ? (
        <button
          type="button"
          onClick={onLinkClick}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878F9] hover:text-[#0662CC] dark:text-[#4CA1FF] dark:hover:text-[#7BB8FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  );
}
