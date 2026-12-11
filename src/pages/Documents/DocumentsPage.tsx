import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useCms } from '../../cms/CmsContext';
import { CmsSectionRenderer } from '../../cms/components/shared/CmsSectionRenderer';
import { indexedDbCmsRepository } from '../../cms/storage/repository';
import type { CmsDocument, CmsDocumentFormat } from '../../cms/types';
import { sanitizeUrl } from '../../cms/utils/sanitize';
import { SectionHeading } from '../../components/Brand/DecorativeAccents';
import { PageHero } from '../../components/Hero/PageHero';

export function DocumentsPage() {
  const { publicBundle } = useCms();
  const page = publicBundle.pages.find((p) => p.systemKey === 'documents');
  const [searchParams] = useSearchParams();
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [showAll, setShowAll] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<CmsDocument | null>(null);
  const [modalMode, setModalMode] = useState<'preview' | 'download-notice'>('preview');
  const [docBlobUrl, setDocBlobUrl] = useState<string>('');

  useEffect(() => {
    if (page?.seo.title) document.title = page.seo.title;
    if (page?.seo.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', page.seo.description);
    }
  }, [page]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    if (!selectedDoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDoc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDoc]);

  useEffect(() => {
    if (!selectedDoc || !selectedDoc.downloadUrl) {
      setDocBlobUrl('');
      return;
    }
    let active = true;
    indexedDbCmsRepository.resolveMediaBlobUrl(selectedDoc.downloadUrl).then((url) => {
      if (active) setDocBlobUrl(url);
    });
    return () => {
      active = false;
    };
  }, [selectedDoc]);

  const publishedDocs = useMemo(
    () => publicBundle.documents.filter((d) => d.status === 'published'),
    [publicBundle.documents]
  );

  const formats = useMemo(() => {
    const set = new Set<string>(['All']);
    publishedDocs.forEach((d) => set.add(d.format));
    return Array.from(set);
  }, [publishedDocs]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedDocs.filter((doc) => {
      const matchesFormat = selectedFormat === 'All' || doc.format === selectedFormat;
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.format.toLowerCase().includes(q);
      return matchesFormat && matchesQuery;
    });
  }, [publishedDocs, selectedFormat, query]);

  const visibleDocs =
    showAll || selectedFormat !== 'All' || query.trim() !== ''
      ? filteredDocs
      : filteredDocs.slice(0, 6);

  const renderFormatBadge = (format: CmsDocumentFormat) => {
    let bg = 'bg-[#0878F9]';
    let IconComp = FileText;
    if (format === 'PDF') {
      bg = 'bg-[#E11D48]';
    } else if (format === 'XLS' || format === 'XLSX') {
      bg = 'bg-[#059669]';
      IconComp = FileSpreadsheet;
    } else if (format === 'PPT' || format === 'PPTX') {
      bg = 'bg-[#D97706]';
    }

    return (
      <div className="relative w-14 h-16 mx-auto flex flex-col items-center justify-center rounded-xl shadow-md overflow-hidden select-none">
        <div className={`w-full h-full ${bg} text-white flex flex-col items-center justify-center gap-0.5`}>
          <IconComp className="w-5 h-5 opacity-90" />
          <span className="text-[11px] font-extrabold tracking-wider">{format}</span>
        </div>
        <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-white/30 rounded-bl-md" aria-hidden="true" />
      </div>
    );
  };

  const handleOpenResource = async (doc: CmsDocument, mode: 'preview' | 'download-notice') => {
    if (mode === 'download-notice' && doc.availableForDirectDownload && doc.downloadUrl) {
      const resolved = await indexedDbCmsRepository.resolveMediaBlobUrl(doc.downloadUrl);
      if (resolved) {
        const link = document.createElement('a');
        link.href = resolved;
        link.download = doc.fileName || `${doc.title}.${doc.format.toLowerCase()}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
    }
    setSelectedDoc(doc);
    setModalMode(mode);
  };

  const extraSections = (page?.sections || [])
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        title={page?.hero.title || 'Documents'}
        subtitle={page?.hero.subtitle || 'DOWNLOAD • LEARN • USE'}
        quote={page?.hero.quote || 'Useful Resources for Your Journey.'}
        image={page?.hero.image || '/images/hero-documents-books.png'}
        imageAlt={page?.hero.imageAlt || 'Stack of hardcover books overlooking snowy Himalayan mountains'}
        textAlign={page?.hero.textAlign}
        imagePosition={page?.hero.imagePosition}
      />

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <SectionHeading
          title="Available Documents"
          linkLabel={!showAll && filteredDocs.length > 6 ? 'View All' : undefined}
          onLinkClick={
            !showAll && filteredDocs.length > 6
              ? () => {
                  setSelectedFormat('All');
                  setQuery('');
                  setShowAll(true);
                }
              : undefined
          }
        />

        {/* Format Filters & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EAF2FE] dark:bg-[#0B1D3F] border border-[#DCE8FB] dark:border-[#193360] w-fit max-w-full">
            {formats.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFormat === fmt
                    ? 'bg-[#0878F9] text-white shadow-sm'
                    : 'text-[#172B4D] dark:text-[#AFC4E6] hover:text-[#0878F9] dark:hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents..."
              aria-label="Search documents"
              className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] text-sm text-[#071A3A] dark:text-white placeholder:text-[#6B7E9D] focus:outline-none focus:border-[#0878F9]"
            />
            <Search className="w-4 h-4 text-[#6B7E9D] absolute right-3 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Document Cards Grid */}
        {visibleDocs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between text-center"
              >
                <div>
                  {renderFormatBadge(doc.format)}
                  <h3 className="mt-4 text-lg font-bold text-[#071A3A] dark:text-white">
                    {doc.title} ({doc.format})
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#4A5E7E] dark:text-[#A5BBE0] leading-relaxed">
                    {doc.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EDF3FD] dark:border-[#162F59]">
                  <div className="flex items-center justify-center gap-3 text-xs text-[#516382] dark:text-[#96AED6] tabular-nums mb-3">
                    <span>{doc.fileSize}</span>
                    <span aria-hidden="true">•</span>
                    <span>{doc.category}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenResource(doc, 'preview')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCE8FB] dark:border-[#24447A] bg-[#F5F9FF] dark:bg-[#10264D] hover:border-[#0878F9] text-xs font-semibold text-[#071A3A] dark:text-white transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#0878F9]" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenResource(doc, 'download-notice')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{doc.downloadLabel || 'Download'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center">
            <p className="text-base font-semibold text-[#071A3A] dark:text-white">
              No documents matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedFormat('All');
                setQuery('');
              }}
              className="mt-3 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {extraSections.map((sec) => (
        <CmsSectionRenderer key={sec.id} section={sec} />
      ))}

      {/* Document Preview & Download Modal */}
      {selectedDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
          onClick={() => setSelectedDoc(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
              <div>
                <h3 id="doc-modal-title" className="text-lg font-bold text-[#071A3A] dark:text-white">
                  {selectedDoc.title} ({selectedDoc.format})
                </h3>
                <p className="text-xs text-[#516382] dark:text-[#96AED6] tabular-nums">
                  {selectedDoc.fileSize} • Updated {selectedDoc.updatedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                aria-label="Close document preview"
                className="w-9 h-9 rounded-full bg-[#F1F7FF] dark:bg-[#122952] text-[#071A3A] dark:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {modalMode === 'download-notice' && !selectedDoc.availableForDirectDownload && (
                <div className="rounded-xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#5C4100] dark:text-[#FFD873]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D99B00]" />
                  <div>
                    <p className="font-semibold">File Not Yet Uploaded</p>
                    <p className="mt-0.5 opacity-90">
                      Direct binary download for <code className="font-mono">{selectedDoc.fileName}</code> will
                      become active once uploaded via Admin CMS Documents. You can review the full outline below.
                    </p>
                  </div>
                </div>
              )}

              {selectedDoc.format === 'PDF' && docBlobUrl && (
                <iframe
                  src={docBlobUrl}
                  title={selectedDoc.title}
                  className="w-full h-[380px] rounded-xl border border-[#DCE8FB] dark:border-[#1B3562]"
                />
              )}

              <p className="text-sm text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">
                {selectedDoc.description}
              </p>

              {selectedDoc.previewSections.length > 0 && (
                <div className="rounded-xl bg-[#F1F7FF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1C3A70] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0878F9] dark:text-[#63AAFF] mb-2.5">
                    Included Sections Preview
                  </p>
                  <ul className="space-y-1.5 text-sm text-[#071A3A] dark:text-white">
                    {selectedDoc.previewSections.map((sec, i) => (
                      <li key={i}>{sec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex justify-end gap-2">
              {selectedDoc.availableForDirectDownload && docBlobUrl && (
                <a
                  href={sanitizeUrl(docBlobUrl)}
                  download={selectedDoc.fileName || `${selectedDoc.title}.${selectedDoc.format.toLowerCase()}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs sm:text-sm font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{selectedDoc.downloadLabel || 'Download File'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="px-5 py-2 rounded-full border border-[#DCE8FB] dark:border-[#24447A] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
