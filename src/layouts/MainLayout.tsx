import React, { useEffect } from 'react';
import { Eye, Lock, Wrench } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCms } from '../cms/CmsContext';
import { Footer } from '../components/Footer/Footer';
import { Header } from '../components/Header/Header';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { publicBundle, isPreviewMode, setPreviewMode } = useCms();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  const maintenanceActive = publicBundle.generalSettings.maintenanceMode && !isPreviewMode;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9FF] dark:bg-[#040E21] text-[#172B4D] dark:text-[#E6EFFC] transition-colors">
      {isPreviewMode && (
        <div className="bg-[#FFB900] text-[#071A3A] px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 z-50">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 shrink-0" />
            <span>Draft Preview Mode — Showing unpublished CMS changes</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="px-2.5 py-1 rounded bg-[#071A3A] text-white hover:bg-[#0878F9] transition-colors"
            >
              Back to Admin CMS
            </Link>
            <button
              type="button"
              onClick={() => {
                setPreviewMode(false);
                navigate(pathname);
              }}
              className="px-2.5 py-1 rounded bg-white/80 hover:bg-white text-[#071A3A] cursor-pointer"
            >
              Exit Preview
            </button>
          </div>
        </div>
      )}

      {maintenanceActive ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] flex items-center justify-center mb-4">
            <Wrench className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3A] dark:text-white">
            {publicBundle.generalSettings.siteName} — Maintenance
          </h1>
          <p className="mt-2.5 max-w-md text-sm text-[#516382] dark:text-[#96AED6] leading-relaxed">
            {publicBundle.generalSettings.maintenanceMessage}
          </p>
          <Link
            to="/admin"
            className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0878F9] text-white text-xs font-semibold"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Open Admin CMS</span>
          </Link>
        </div>
      ) : (
        <>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </>
      )}
    </div>
  );
}
