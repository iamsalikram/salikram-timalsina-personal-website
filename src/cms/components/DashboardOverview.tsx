import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Eye,
  FileSpreadsheet,
  FileText,
  Film,
  HardDrive,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Plus,
  UploadCloud,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCms } from '../CmsContext';
import { formatBytes } from '../utils/sanitize';
import type { AdminModuleId } from './AdminLayout';

interface DashboardOverviewProps {
  onNavigateModule: (id: AdminModuleId) => void;
}

export function DashboardOverview({ onNavigateModule }: DashboardOverviewProps) {
  const {
    draftBundle,
    publishedBundle,
    hasUnpublishedChanges,
    publishDraft,
    setPreviewMode,
    getStorageUsage,
  } = useCms();
  const navigate = useNavigate();

  const [storageStats, setStorageStats] = useState<{ usedBytes: number; quotaBytes: number } | null>(
    null
  );

  useEffect(() => {
    getStorageUsage().then(setStorageStats);
  }, [getStorageUsage, draftBundle.media.length]);

  const publishedArticles = draftBundle.articles.filter((a) => a.status === 'published').length;
  const draftArticles = draftBundle.articles.filter((a) => a.status === 'draft').length;
  const publishedVideos = draftBundle.videos.filter((v) => v.status === 'published').length;
  const draftVideos = draftBundle.videos.filter((v) => v.status === 'draft').length;
  const publishedGallery = draftBundle.gallery.filter((g) => g.status === 'published').length;
  const draftGallery = draftBundle.gallery.filter((g) => g.status === 'draft').length;
  const publishedDocs = draftBundle.documents.filter((d) => d.status === 'published').length;
  const draftDocs = draftBundle.documents.filter((d) => d.status === 'draft').length;
  const publishedPages = draftBundle.pages.filter((p) => p.status === 'published').length;
  const draftPages = draftBundle.pages.filter((p) => p.status !== 'published').length;

  const totalPublished =
    publishedArticles + publishedVideos + publishedGallery + publishedDocs + publishedPages;
  const totalDrafts = draftArticles + draftVideos + draftGallery + draftDocs + draftPages;

  const statCards = [
    {
      label: 'Published Articles',
      value: publishedArticles,
      sub: `${draftArticles} draft`,
      icon: FileText,
      color: 'text-[#0878F9] bg-[#EAF3FF] dark:bg-[#112A58]',
      target: 'articles' as AdminModuleId,
    },
    {
      label: 'Published Videos',
      value: publishedVideos,
      sub: `${draftVideos} draft`,
      icon: Film,
      color: 'text-[#E11D48] bg-[#FEE2E2] dark:bg-[#3B131B]',
      target: 'videos' as AdminModuleId,
    },
    {
      label: 'Gallery Photos',
      value: publishedGallery,
      sub: `${draftGallery} draft`,
      icon: ImageIcon,
      color: 'text-[#059669] bg-[#D1FAE5] dark:bg-[#0D3829]',
      target: 'gallery' as AdminModuleId,
    },
    {
      label: 'Documents',
      value: publishedDocs,
      sub: `${draftDocs} draft`,
      icon: FileSpreadsheet,
      color: 'text-[#D97706] bg-[#FEF3C7] dark:bg-[#3A2807]',
      target: 'documents' as AdminModuleId,
    },
    {
      label: 'Total Published Items',
      value: totalPublished,
      sub: `${publishedPages} active pages`,
      icon: Layers,
      color: 'text-[#0878F9] bg-[#EAF3FF] dark:bg-[#112A58]',
      target: 'pages' as AdminModuleId,
    },
    {
      label: 'Draft / Hidden Items',
      value: totalDrafts,
      sub: hasUnpublishedChanges ? 'Unpublished edits waiting' : 'Synced with live',
      icon: Clock,
      color: 'text-[#7C3AED] bg-[#EDE9FE] dark:bg-[#29194D]',
      target: 'pages' as AdminModuleId,
    },
  ];

  const chartItems = [
    { label: 'Articles', count: draftBundle.articles.length, color: 'bg-[#0878F9]' },
    { label: 'Gallery', count: draftBundle.gallery.length, color: 'bg-[#059669]' },
    { label: 'Pages', count: draftBundle.pages.length, color: 'bg-[#FFB900]' },
    { label: 'Videos', count: draftBundle.videos.length, color: 'bg-[#E11D48]' },
    { label: 'Documents', count: draftBundle.documents.length, color: 'bg-[#7C3AED]' },
    { label: 'Media', count: draftBundle.media.length, color: 'bg-[#0EA5E9]' },
  ];
  const maxChart = Math.max(...chartItems.map((c) => c.count), 1);

  const recentPages = [...draftBundle.pages]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome & Top Actions */}
      <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF]">
            Content Control Center
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-[#071A3A] dark:text-white">
            Welcome back, {draftBundle.generalSettings.siteName}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0]">
            Last published: {new Date(publishedBundle.lastPublishedAt).toLocaleString()} • Storage:
            Browser IndexedDB &amp; LocalStorage
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPreviewMode(true);
              navigate('/?preview=draft');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] bg-[#F5F9FF] dark:bg-[#0E2247] text-xs font-semibold text-[#071A3A] dark:text-white hover:border-[#0878F9] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#0878F9]" />
            <span>Preview Website</span>
          </button>

          <button
            type="button"
            onClick={() => publishDraft('Published from Dashboard')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{hasUnpublishedChanges ? 'Publish All Drafts' : 'Republish Live Site'}</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateModule(card.target)}
              className="text-left rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 hover:border-[#0878F9] transition-colors cursor-pointer flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold text-[#516382] dark:text-[#96AED6]">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#071A3A] dark:text-white tabular-nums">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#516382] dark:text-[#96AED6]">
                  {card.sub}
                </p>
              </div>
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick Content Creation + Overview Chart + Storage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Quick Actions */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { label: 'Edit Homepage', icon: Home, to: 'home-editor' as AdminModuleId },
              { label: 'New Article', icon: Plus, to: 'articles' as AdminModuleId },
              { label: 'Page Builder', icon: LayoutTemplate, to: 'page-builder' as AdminModuleId },
              { label: 'Upload Media', icon: HardDrive, to: 'media' as AdminModuleId },
              { label: 'Add Video', icon: Film, to: 'videos' as AdminModuleId },
              { label: 'Upload Document', icon: FileSpreadsheet, to: 'documents' as AdminModuleId },
            ].map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => onNavigateModule(qa.to)}
                  className="flex items-center gap-2 p-3 rounded-xl bg-[#F5F9FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] hover:border-[#0878F9] text-xs font-bold text-[#071A3A] dark:text-white transition-colors cursor-pointer text-left"
                >
                  <Icon className="w-4 h-4 text-[#0878F9] shrink-0" />
                  <span className="truncate">{qa.label}</span>
                </button>
              );
            })}
          </div>

          {/* Browser Storage Meter */}
          <div className="pt-3 border-t border-[#EDF3FD] dark:border-[#162F59]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-[#071A3A] dark:text-white">
                Browser Storage (IndexedDB)
              </span>
              <span className="tabular-nums text-[#516382] dark:text-[#96AED6]">
                {storageStats
                  ? `${formatBytes(storageStats.usedBytes)} / ${formatBytes(storageStats.quotaBytes)}`
                  : `${draftBundle.media.filter((m) => m.isUploadedBlob).length} uploaded blobs`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EAF2FE] dark:bg-[#10264D] overflow-hidden">
              <div
                className="h-full bg-[#0878F9] rounded-full transition-all"
                style={{
                  width: storageStats?.quotaBytes
                    ? `${Math.min(100, Math.max(3, (storageStats.usedBytes / storageStats.quotaBytes) * 100))}%`
                    : '8%',
                }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[#516382] dark:text-[#96AED6]">
              All edits and uploaded files persist locally in this browser. Export a JSON backup in
              General Settings before clearing browser data.
            </p>
          </div>
        </div>

        {/* Content Distribution Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white">
              Content Overview
            </h3>
            <span className="text-xs text-[#516382] dark:text-[#96AED6] tabular-nums">
              {draftBundle.media.length} total media assets
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {chartItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#071A3A] dark:text-white">{item.label}</span>
                  <span className="font-bold text-[#516382] dark:text-[#96AED6] tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#F1F7FF] dark:bg-[#0E2247] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-300`}
                    style={{ width: `${Math.round((item.count / maxChart) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Updated Pages & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white">
              Recently Updated Pages
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('pages')}
              className="text-xs font-semibold text-[#0878F9] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Pages</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-[#EDF3FD] dark:divide-[#162F59]">
            {recentPages.map((p) => (
              <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#071A3A] dark:text-white truncate">
                    {p.title}
                  </p>
                  <p className="text-xs text-[#516382] dark:text-[#96AED6] font-mono truncate">
                    {p.slug}
                  </p>
                </div>
                <span className="text-[11px] font-semibold capitalize text-[#0878F9] dark:text-[#63AAFF] shrink-0">
                  {p.status} · {new Date(p.updatedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white mb-3">
            Recent Activity
          </h3>
          {draftBundle.activityLog.length === 0 ? (
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">No activity recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#EDF3FD] dark:divide-[#162F59] max-h-64 overflow-y-auto">
              {draftBundle.activityLog.slice(0, 8).map((act) => (
                <li key={act.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#071A3A] dark:text-white">
                      {act.action}
                    </p>
                    <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                      {act.module} — {act.detail}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#516382] dark:text-[#96AED6] whitespace-nowrap tabular-nums">
                    {new Date(act.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
