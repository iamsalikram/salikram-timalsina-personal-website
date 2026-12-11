import { useState } from 'react';
import { useCms } from './CmsContext';
import { AdminLayout, type AdminModuleId } from './components/AdminLayout';
import { AdminLogin } from './components/AdminLogin';
import { AppearanceManager } from './components/AppearanceManager';
import { ArticlesManager } from './components/ArticlesManager';
import { DashboardOverview } from './components/DashboardOverview';
import { DocumentsManager } from './components/DocumentsManager';
import { FooterManager } from './components/FooterManager';
import { GalleryManager } from './components/GalleryManager';
import { GeneralSettingsManager } from './components/GeneralSettingsManager';
import { HeaderManager } from './components/HeaderManager';
import { HomePageEditor } from './components/HomePageEditor';
import { LatestUpdatesManager } from './components/LatestUpdatesManager';
import { MediaLibraryManager } from './components/MediaLibraryManager';
import { PageManager } from './components/PageManager';
import { SeoSettingsManager } from './components/SeoSettingsManager';
import { SocialMediaManager } from './components/SocialMediaManager';
import { VideosManager } from './components/VideosManager';
import { VisualPageBuilder } from './components/VisualPageBuilder';

export function AdminPage() {
  const { adminSession, draftBundle, loaded } = useCms();
  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [builderPageId, setBuilderPageId] = useState<string>(
    () => draftBundle.pages[0]?.id || 'page-home'
  );

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F8FF] dark:bg-[#040E21] text-sm font-semibold text-[#516382] dark:text-[#96AED6]">
        Loading Salikram CMS workspace...
      </div>
    );
  }

  if (!adminSession) {
    return <AdminLogin />;
  }

  const handleOpenBuilder = (pageId: string) => {
    setBuilderPageId(pageId);
    setActiveModule('page-builder');
  };

  return (
    <AdminLayout
      activeModule={activeModule}
      onSelectModule={(mod) => {
        setActiveModule(mod);
        setGlobalSearch('');
      }}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {activeModule === 'dashboard' && (
        <DashboardOverview onNavigateModule={setActiveModule} />
      )}
      {activeModule === 'pages' && (
        <PageManager
          searchQuery={globalSearch}
          onOpenBuilder={handleOpenBuilder}
          onNavigateModule={setActiveModule}
        />
      )}
      {activeModule === 'page-builder' && (
        <VisualPageBuilder
          selectedPageId={builderPageId}
          onSelectPageId={setBuilderPageId}
        />
      )}
      {activeModule === 'home-editor' && (
        <HomePageEditor onNavigateModule={setActiveModule} />
      )}
      {activeModule === 'articles' && <ArticlesManager searchQuery={globalSearch} />}
      {activeModule === 'videos' && <VideosManager searchQuery={globalSearch} />}
      {activeModule === 'gallery' && <GalleryManager searchQuery={globalSearch} />}
      {activeModule === 'documents' && <DocumentsManager searchQuery={globalSearch} />}
      {activeModule === 'media' && <MediaLibraryManager searchQuery={globalSearch} />}
      {activeModule === 'social' && <SocialMediaManager />}
      {activeModule === 'updates' && <LatestUpdatesManager />}
      {activeModule === 'header' && <HeaderManager />}
      {activeModule === 'footer' && <FooterManager />}
      {activeModule === 'appearance' && <AppearanceManager />}
      {activeModule === 'seo' && <SeoSettingsManager />}
      {activeModule === 'settings' && <GeneralSettingsManager />}
    </AdminLayout>
  );
}
