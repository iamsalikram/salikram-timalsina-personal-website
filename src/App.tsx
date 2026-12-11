import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AdminPage } from './cms/AdminPage';
import { CmsProvider } from './cms/CmsContext';
import { ThemeProvider } from './hooks/useTheme';
import { MainLayout } from './layouts/MainLayout';
import { AboutPage } from './pages/About/AboutPage';
import { ArticleDetailPage } from './pages/ArticleDetails/ArticleDetailPage';
import { ArticlesPage } from './pages/Articles/ArticlesPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { CustomPage } from './pages/CustomPage/CustomPage';
import { DocumentsPage } from './pages/Documents/DocumentsPage';
import { GalleryPage } from './pages/Gallery/GalleryPage';
import { HomePage } from './pages/Home/HomePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicy/PrivacyPolicyPage';
import { SearchPage } from './pages/Search/SearchPage';
import { TermsOfServicePage } from './pages/TermsOfService/TermsOfServicePage';
import { VideosPage } from './pages/Videos/VideosPage';

function BlogSlugRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/articles/${slug}` : '/articles'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <CmsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/*" element={<AdminPage />} />
            <Route
              path="/*"
              element={
                <MainLayout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/articles" element={<ArticlesPage />} />
                    <Route path="/articles/:slug" element={<ArticleDetailPage />} />
                    {/* Redirect legacy /blog URLs cleanly into unified /articles */}
                    <Route path="/blog" element={<Navigate to="/articles" replace />} />
                    <Route path="/blog/:slug" element={<BlogSlugRedirect />} />
                    <Route path="/videos" element={<VideosPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/documents" element={<DocumentsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                    <Route path="*" element={<CustomPage />} />
                  </Routes>
                </MainLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </CmsProvider>
    </ThemeProvider>
  );
}

