import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { sanitizeUrl } from '../../cms/utils/sanitize';
import { useTheme } from '../../hooks/useTheme';
import { MountainLogo } from '../Brand/MountainLogo';
import { SafeImage } from '../ImageWithFallback/SafeImage';

export function Header() {
  const { publicBundle } = useCms();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const header = publicBundle.headerConfig;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpenMobile, setSearchOpenMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickResults, setShowQuickResults] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setShowQuickResults(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowQuickResults(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowQuickResults(false);
        setMobileOpen(false);
        setSearchOpenMobile(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Visible navigation items sorted by order (explicitly excludes /admin from public nav)
  const navItems = useMemo(() => {
    return [...header.navItems]
      .filter((n) => n.visible && !n.to.toLowerCase().startsWith('/admin'))
      .sort((a, b) => a.order - b.order);
  }, [header.navItems]);

  const publishedArticles = useMemo(
    () => publicBundle.articles.filter((a) => a.status === 'published'),
    [publicBundle.articles]
  );
  const publishedVideos = useMemo(
    () => publicBundle.videos.filter((v) => v.status === 'published'),
    [publicBundle.videos]
  );
  const visibleGallery = useMemo(
    () => publicBundle.gallery.filter((g) => g.visible && g.status === 'published'),
    [publicBundle.gallery]
  );
  const publishedDocs = useMemo(
    () => publicBundle.documents.filter((d) => d.status === 'published'),
    [publicBundle.documents]
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const quickMatches =
    trimmedQuery.length >= 2
      ? [
          ...publishedArticles
            .filter((a) => a.title.toLowerCase().includes(trimmedQuery))
            .map((a) => ({
              id: a.id,
              title: a.title,
              type: 'Article',
              to: `/articles/${a.slug}`,
            })),
          ...publishedVideos
            .filter((v) => v.title.toLowerCase().includes(trimmedQuery))
            .map((v) => ({
              id: v.id,
              title: v.title,
              type: 'Video',
              to: `/videos?q=${encodeURIComponent(searchQuery.trim())}`,
            })),
          ...visibleGallery
            .filter(
              (g) =>
                g.title.toLowerCase().includes(trimmedQuery) ||
                g.location.toLowerCase().includes(trimmedQuery)
            )
            .map((g) => ({
              id: g.id,
              title: g.title,
              type: 'Gallery',
              to: `/gallery?category=${encodeURIComponent(g.category)}`,
            })),
          ...publishedDocs
            .filter((d) => d.title.toLowerCase().includes(trimmedQuery))
            .map((d) => ({
              id: d.id,
              title: `${d.title} (${d.format})`,
              type: 'Document',
              to: `/documents?q=${encodeURIComponent(searchQuery.trim())}`,
            })),
        ].slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setShowQuickResults(false);
    setSearchOpenMobile(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const navLinkClass = (active: boolean) =>
    `px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] xl:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
      active
        ? 'bg-[#0878F9] text-white shadow-sm shadow-[#0878F9]/25'
        : 'text-[#071A3A] dark:text-[#D9E7FF] hover:text-[#0878F9] dark:hover:text-white hover:bg-[#F1F7FF] dark:hover:bg-[#11264D]'
    }`;

  const headerSurfaceClass =
    header.appearance === 'solid'
      ? 'bg-white dark:bg-[#06132B]'
      : header.appearance === 'minimal'
      ? 'bg-white/80 dark:bg-[#06132B]/80 backdrop-blur-xs'
      : 'bg-white/95 dark:bg-[#06132B]/95 backdrop-blur-md';

  const activeLogoSrc = theme === 'dark' && header.altLogo ? header.altLogo : header.mainLogo;

  return (
    <header
      className={`sticky top-0 z-40 w-full ${headerSurfaceClass} border-b border-[#DCE8FB] dark:border-[#16305C] transition-colors`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mountain Logo (or custom uploaded logo) + Brand Name */}
        <Link
          to="/"
          className="flex items-center gap-1.5 sm:gap-2 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9] rounded-lg pr-1"
        >
          {header.useCustomLogo && activeLogoSrc ? (
            <SafeImage
              src={activeLogoSrc}
              alt={header.siteName}
              loading="eager"
              className="h-8 w-auto max-w-[120px] object-contain"
            />
          ) : (
            <MountainLogo
              variant="header"
              className="h-7 w-10 sm:h-8 sm:w-12 xl:w-14 transition-transform duration-200 group-hover:scale-[1.03]"
            />
          )}
          <div className="flex flex-col">
            <span className="text-[15px] sm:text-base xl:text-[17px] font-bold tracking-tight text-[#071A3A] dark:text-white whitespace-nowrap leading-tight">
              {header.siteName}
            </span>
            {header.showTagline && header.tagline && (
              <span className="text-[9px] font-bold tracking-widest uppercase text-[#0878F9] dark:text-[#63AAFF] hidden sm:block">
                {header.tagline}
              </span>
            )}
          </div>
        </Link>

        {/* Center: Clean Flat Navigation (No Dropdowns) */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {navItems.map((item) => {
            const isExternal = /^https?:\/\//i.test(item.to);
            if (isExternal) {
              return (
                <a
                  key={item.id}
                  href={sanitizeUrl(item.to)}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  className={navLinkClass(false)}
                >
                  {item.label}
                </a>
              );
            }
            return (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => navLinkClass(isActive)}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Search + Theme Toggle + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {header.showSearch && (
            <>
              <div ref={searchRef} className="relative hidden md:block">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setShowQuickResults(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowQuickResults(true);
                    }}
                    placeholder={header.searchPlaceholder || 'Search here...'}
                    aria-label="Search site content"
                    className="w-36 xl:w-44 h-9 pl-3.5 pr-8 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs xl:text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] dark:placeholder:text-[#8CA4CA] focus:outline-none focus:w-44 xl:focus:w-52 focus:border-[#0878F9] focus:ring-2 focus:ring-[#0878F9]/20 transition-all"
                  />
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="absolute right-2.5 text-[#516382] dark:text-[#9AB2D9] hover:text-[#0878F9] transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </form>

                {showQuickResults && quickMatches.length > 0 && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-white dark:bg-[#0B1C3D] border border-[#DCE8FB] dark:border-[#1B3766] shadow-xl p-2 z-50">
                    <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B7E9D] dark:text-[#8CA4CA]">
                      Quick Matches
                    </div>
                    {quickMatches.map((match) => (
                      <Link
                        key={`${match.type}-${match.id}`}
                        to={match.to}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[#F1F7FF] dark:hover:bg-[#132B57] transition-colors"
                      >
                        <span className="text-sm font-medium text-[#071A3A] dark:text-white truncate">
                          {match.title}
                        </span>
                        <span className="text-[11px] font-semibold text-[#0878F9] dark:text-[#68ADFF] shrink-0">
                          {match.type}
                        </span>
                      </Link>
                    ))}
                    <Link
                      to={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                      className="block text-center text-xs font-semibold text-[#0878F9] dark:text-[#68ADFF] py-1.5 mt-1 border-t border-[#E6EFFC] dark:border-[#1A3562] hover:underline"
                    >
                      View all search results →
                    </Link>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchOpenMobile((prev) => !prev);
                  setMobileOpen(false);
                }}
                aria-label="Toggle search bar"
                className="md:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[#071A3A] dark:text-white cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </>
          )}

          {header.showThemeToggle && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="relative inline-flex items-center justify-between w-13 sm:w-14 h-8 p-1 rounded-full bg-[#EAF2FE] dark:bg-[#10264E] border border-[#D4E4FC] dark:border-[#244580] transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0878F9]"
            >
              <span
                className={`z-10 flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full transition-colors ${
                  theme === 'light' ? 'bg-white text-[#FFB900] shadow-sm' : 'text-[#8AA3CC]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </span>
              <span
                className={`z-10 flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full transition-colors ${
                  theme === 'dark' ? 'bg-[#0878F9] text-white shadow-sm' : 'text-[#516382]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setSearchOpenMobile(false);
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[#071A3A] dark:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {header.showSearch && searchOpenMobile && (
        <div className="md:hidden border-t border-[#DCE8FB] dark:border-[#16305C] bg-white dark:bg-[#06132B] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={header.searchPlaceholder || 'Search articles, videos, photos, documents...'}
              aria-label="Search site content"
              className="w-full h-10 pl-4 pr-10 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D]"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3.5 text-[#0878F9]"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DCE8FB] dark:border-[#16305C] bg-white dark:bg-[#06132B] px-4 py-4 space-y-3 shadow-lg">
          {header.showSearch && (
            <form onSubmit={handleSearchSubmit} className="relative flex items-center md:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={header.searchPlaceholder || 'Search here...'}
                aria-label="Search site content"
                className="w-full h-10 pl-4 pr-10 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D]"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-3.5 text-[#516382] dark:text-[#9AB2D9]"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-sm font-semibold text-center transition-colors ${
                    isActive
                      ? 'bg-[#0878F9] text-white'
                      : 'bg-[#F5F9FF] dark:bg-[#0D2145] text-[#071A3A] dark:text-white hover:bg-[#EAF2FE]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
