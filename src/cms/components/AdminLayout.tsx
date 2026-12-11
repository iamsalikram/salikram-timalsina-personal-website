import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Film,
  Globe,
  HardDrive,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Palette,
  PanelBottom,
  PanelTop,
  Search,
  Settings,
  Share2,
  Sun,
  UploadCloud,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MountainLogo } from '../../components/Brand/MountainLogo';
import { useTheme } from '../../hooks/useTheme';
import { useCms } from '../CmsContext';

export type AdminModuleId =
  | 'dashboard'
  | 'pages'
  | 'page-builder'
  | 'home-editor'
  | 'articles'
  | 'videos'
  | 'gallery'
  | 'documents'
  | 'media'
  | 'social'
  | 'updates'
  | 'header'
  | 'footer'
  | 'appearance'
  | 'seo'
  | 'settings';

export const ADMIN_SIDEBAR_ITEMS: {
  id: AdminModuleId;
  label: string;
  icon: typeof LayoutDashboard;
  group: 'Core' | 'Content' | 'Site Structure' | 'Config';
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Core' },
  { id: 'pages', label: 'Page Management', icon: Layers, group: 'Core' },
  { id: 'page-builder', label: 'Page Builder', icon: LayoutTemplate, group: 'Core' },
  { id: 'home-editor', label: 'Homepage Editor', icon: Home, group: 'Core' },
  { id: 'articles', label: 'Articles', icon: FileText, group: 'Content' },
  { id: 'videos', label: 'Videos', icon: Film, group: 'Content' },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon, group: 'Content' },
  { id: 'documents', label: 'Documents', icon: FileSpreadsheet, group: 'Content' },
  { id: 'media', label: 'Media Library', icon: HardDrive, group: 'Content' },
  { id: 'social', label: 'Social Media', icon: Share2, group: 'Site Structure' },
  { id: 'updates', label: 'Latest Updates', icon: Megaphone, group: 'Site Structure' },
  { id: 'header', label: 'Header & Navigation', icon: PanelTop, group: 'Site Structure' },
  { id: 'footer', label: 'Footer Manager', icon: PanelBottom, group: 'Site Structure' },
  { id: 'appearance', label: 'Website Appearance', icon: Palette, group: 'Config' },
  { id: 'seo', label: 'SEO Settings', icon: Globe, group: 'Config' },
  { id: 'settings', label: 'General Settings', icon: Settings, group: 'Config' },
];

interface AdminLayoutProps {
  activeModule: AdminModuleId;
  onSelectModule: (id: AdminModuleId) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  children: React.ReactNode;
}

export function AdminLayout({
  activeModule,
  onSelectModule,
  globalSearch,
  onGlobalSearchChange,
  children,
}: AdminLayoutProps) {
  const {
    draftBundle,
    hasUnpublishedChanges,
    saving,
    storageError,
    clearStorageError,
    publishDraft,
    setPreviewMode,
    adminSession,
    logout,
  } = useCms();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('salikram_cms_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('salikram_cms_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handlePublishAll = async () => {
    try {
      await publishDraft();
      setPublishNotice('Published all draft updates to the public website.');
      setTimeout(() => setPublishNotice(null), 3500);
    } catch {
      // handled via storageError
    }
  };

  const handlePreviewWebsite = () => {
    setPreviewMode(true);
    navigate('/?preview=draft');
  };

  const handleViewPublic = () => {
    setPreviewMode(false);
    navigate('/');
  };

  const activeMeta = ADMIN_SIDEBAR_ITEMS.find((i) => i.id === activeModule);

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Row */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <MountainLogo variant="footer" className="h-7 w-11 shrink-0" />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-white truncate">Salikram CMS</p>
              <p className="text-[10px] font-semibold text-[#FFB900] truncate">
                Local Studio Preview
              </p>
            </div>
          )}
        </div>
        {!isMobile && (
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar"
            className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav aria-label="Admin sidebar navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {ADMIN_SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed && !isMobile ? item.label : undefined}
              onClick={() => {
                onSelectModule(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0878F9] text-white shadow-sm'
                  : 'text-[#B8CAE6] hover:text-white hover:bg-white/10'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={handlePreviewWebsite}
            title={collapsed && !isMobile ? 'Preview Website' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-[#FFB900] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap ${
              collapsed && !isMobile ? 'justify-center px-2' : ''
            }`}
          >
            <Eye className="w-4 h-4 shrink-0" />
            {(!collapsed || isMobile) && <span>Preview Website</span>}
          </button>

          <button
            type="button"
            onClick={handleViewPublic}
            title={collapsed && !isMobile ? 'View Public Website' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-[#B8CAE6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap ${
              collapsed && !isMobile ? 'justify-center px-2' : ''
            }`}
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {(!collapsed || isMobile) && <span>View Public Website</span>}
          </button>

          <button
            type="button"
            onClick={logout}
            title={collapsed && !isMobile ? 'Logout' : undefined}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold text-red-300 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer whitespace-nowrap ${
              collapsed && !isMobile ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {(!collapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </nav>

      {/* Bottom Profile Footer */}
      {(!collapsed || isMobile) && (
        <div className="p-3 border-t border-white/10 text-[11px] text-[#9BB2D4]">
          <p className="font-bold text-white truncate">{adminSession?.username || 'Admin'}</p>
          <p className="truncate opacity-80">{adminSession?.email}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FF] dark:bg-[#040E21] text-[#172B4D] dark:text-[#E6EFFC]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#00132F] border-r border-white/10 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/60 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[270px] max-w-[85vw] h-full bg-[#00132F] border-r border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#06132B]/95 backdrop-blur-md border-b border-[#DCE8FB] dark:border-[#16305C] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-9 h-9 rounded-lg bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#516382] dark:text-[#96AED6]">
                <span>Admin CMS</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#0878F9] dark:text-[#63AAFF] truncate">
                  {activeMeta?.label}
                </span>
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#071A3A] dark:text-white truncate">
                {activeMeta?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search Input */}
            <div className="relative hidden md:block">
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Filter current view..."
                aria-label="Filter admin items"
                className="w-44 xl:w-56 h-9 pl-3 pr-8 rounded-lg bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9]"
              />
              <Search className="w-3.5 h-3.5 text-[#6B7E9D] absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            {/* Save / Draft Indicator */}
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[#516382] dark:text-[#96AED6] whitespace-nowrap">
              {saving ? 'Saving...' : hasUnpublishedChanges ? 'Draft Changes Ready' : 'All Published'}
            </span>

            {/* Preview Draft */}
            <button
              type="button"
              onClick={handlePreviewWebsite}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0E2247] hover:border-[#0878F9] text-xs font-semibold text-[#071A3A] dark:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5 text-[#0878F9]" />
              <span>Preview</span>
            </button>

            {/* Publish All Drafts */}
            <button
              type="button"
              onClick={handlePublishAll}
              disabled={saving}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap ${
                hasUnpublishedChanges
                  ? 'bg-[#0878F9] hover:bg-[#0665D4] shadow-sm'
                  : 'bg-[#059669] hover:bg-[#047857]'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{hasUnpublishedChanges ? 'Publish Changes' : 'Published'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-lg bg-[#F1F7FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[#071A3A] dark:text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FFB900]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Status Banners */}
        {storageError && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 flex items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={clearStorageError}
              className="font-bold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {publishNotice && (
          <div className="mx-4 sm:mx-6 mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{publishNotice}</span>
            </div>
            <span className="text-[11px] opacity-80">
              {new Date(draftBundle.lastPublishedAt).toLocaleTimeString()}
            </span>
          </div>
        )}

        {/* Active Module Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
