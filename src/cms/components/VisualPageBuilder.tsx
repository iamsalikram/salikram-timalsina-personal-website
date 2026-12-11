import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCms } from '../CmsContext';
import type {
  CmsSection,
  CmsSectionType,
  CmsTextBlock,
  FontSizeToken,
  FontWeightToken,
  HeadingLevel,
  LineSpacingToken,
  TextAlign,
} from '../types';
import { generateId } from '../utils/sanitize';
import { CmsSectionRenderer } from './shared/CmsSectionRenderer';
import { ConfirmDialog } from './shared/ConfirmDialog';
import { ImageField } from './shared/ImageField';

const SECTION_TEMPLATES: { type: CmsSectionType; label: string; desc: string }[] = [
  { type: 'hero', label: 'Hero Section', desc: 'Large headline, subtext, image & CTA buttons' },
  { type: 'text', label: 'Text Section', desc: 'Multi-heading and multi-paragraph editorial block' },
  { type: 'heading-subheading', label: 'Heading & Subheading', desc: 'Bold section intro banner' },
  { type: 'image-text', label: 'Image & Text', desc: 'Split 2-column image + story layout' },
  { type: 'image-gallery', label: 'Image Gallery', desc: 'Responsive photo showcase grid' },
  { type: 'article-showcase', label: 'Article Showcase', desc: 'Displays latest published articles' },
  { type: 'video-showcase', label: 'Video Showcase', desc: 'Displays featured published videos' },
  { type: 'document-showcase', label: 'Document Showcase', desc: 'Displays downloadable guides' },
  { type: 'social-showcase', label: 'Social Media Showcase', desc: 'Embedded social profile cards' },
  { type: 'updates-ticker', label: 'Latest Updates Ticker', desc: 'Scrolling ticker ribbon' },
  { type: 'featured-content', label: 'Featured Content', desc: 'Curated multi-card highlight strip' },
  { type: 'cta', label: 'Call-to-Action', desc: 'High-contrast prompt with action buttons' },
  { type: 'custom', label: 'Custom Content', desc: 'Flexible freeform builder section' },
];

interface VisualPageBuilderProps {
  selectedPageId: string;
  onSelectPageId: (id: string) => void;
}

export function VisualPageBuilder({ selectedPageId, onSelectPageId }: VisualPageBuilderProps) {
  const { draftBundle, updateDraft } = useCms();

  const currentPage = useMemo(() => {
    return (
      draftBundle.pages.find((p) => p.id === selectedPageId) || draftBundle.pages[0]
    );
  }, [draftBundle.pages, selectedPageId]);

  const sections = useMemo(
    () => [...(currentPage?.sections || [])].sort((a, b) => a.order - b.order),
    [currentPage]
  );

  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsSection | null>(null);
  const [previewMode, setPreviewMode] = useState<'none' | 'section' | 'page'>('none');

  const activeSection = sections.find((s) => s.id === activeSectionId) || sections[0] || null;

  const commitSections = async (nextSections: CmsSection[], detail: string) => {
    if (!currentPage) return;
    await updateDraft(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === currentPage.id
            ? { ...p, sections: nextSections, updatedAt: new Date().toISOString() }
            : p
        ),
      }),
      { action: 'Updated page sections', module: 'Page Builder', detail: `${currentPage.title}: ${detail}` }
    );
  };

  const handleAddSection = async (type: CmsSectionType) => {
    const templateMeta = SECTION_TEMPLATES.find((t) => t.type === type);
    const id = generateId('sec');
    const newSec: CmsSection = {
      id,
      type,
      label: templateMeta?.label || 'Custom Section',
      visible: true,
      order: sections.length,
      eyebrow: 'Featured Section',
      heading: templateMeta?.label || 'Section Heading',
      headingLevel: 'h2',
      headingColor: '',
      headingSize: '2xl',
      headingWeight: 'bold',
      textBlocks: [
        {
          id: generateId('tb'),
          kind: 'subheading',
          headingLevel: 'h3',
          text: 'Subheading — customize text, size, weight, alignment, or add more blocks',
          fontSize: 'lg',
          fontWeight: 'semibold',
          color: '',
          alignment: 'left',
          lineSpacing: 'normal',
        },
        {
          id: generateId('tb'),
          kind: 'paragraph',
          text: 'Add as many paragraphs, subheadings, quotes, captions, and highlighted callouts as you need.',
          fontSize: 'base',
          fontWeight: 'normal',
          color: '',
          alignment: 'left',
          lineSpacing: 'relaxed',
        },
      ],
      images:
        type === 'image-text' || type === 'hero'
          ? [
              {
                id: generateId('img'),
                url: draftBundle.appearance.branding.pageBannerImage,
                alt: 'Section visual',
                caption: '',
                position: 'right',
              },
            ]
          : [],
      buttons:
        type === 'cta' || type === 'hero'
          ? [
              {
                id: generateId('btn'),
                label: 'Learn More',
                url: '/articles',
                variant: 'primary',
              },
            ]
          : [],
      links: [],
      style: {
        background: type === 'cta' ? 'navy' : type === 'hero' ? 'gradient' : 'white',
        customBackgroundColor: '#FFFFFF',
        textAlign: type === 'cta' ? 'center' : 'left',
        imagePosition: 'right',
        padding: 'normal',
        layout: type === 'image-text' || type === 'hero' ? '2-col' : '1-col',
      },
      showcaseConfig: { maxItems: 3, selectedIds: [] },
    };

    await commitSections([...sections, newSec], `Added ${newSec.label}`);
    setActiveSectionId(id);
  };

  const handleDuplicateSection = async (sec: CmsSection) => {
    const copy: CmsSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: generateId('sec'),
      label: `${sec.label} (Copy)`,
      order: sections.length,
    };
    await commitSections([...sections, copy], `Duplicated ${sec.label}`);
    setActiveSectionId(copy.id);
  };

  const handleMoveSection = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    await commitSections(
      copy.map((s, i) => ({ ...s, order: i })),
      `Reordered ${moved.label}`
    );
  };

  const handleDropReorder = async (dropIdx: number) => {
    if (draggedIdx === null || draggedIdx === dropIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(draggedIdx, 1);
    copy.splice(dropIdx, 0, moved);
    setDraggedIdx(null);
    await commitSections(
      copy.map((s, i) => ({ ...s, order: i })),
      `Reordered ${moved.label}`
    );
  };

  const handleUpdateActive = (updater: (sec: CmsSection) => CmsSection) => {
    if (!activeSection) return;
    const next = sections.map((s) => (s.id === activeSection.id ? updater(s) : s));
    commitSections(next, `Edited ${activeSection.label}`);
  };

  const addTextBlock = (kind: CmsTextBlock['kind']) => {
    if (!activeSection) return;
    const block: CmsTextBlock = {
      id: generateId('tb'),
      kind,
      headingLevel: kind === 'subheading' ? 'h3' : undefined,
      text:
        kind === 'subheading'
          ? 'New Subheading'
          : kind === 'quote'
            ? 'Inspiring quote text...'
            : kind === 'highlight'
              ? 'Highlighted key message'
              : kind === 'caption'
                ? 'Caption text'
                : 'New paragraph text...',
      fontSize: kind === 'subheading' ? 'lg' : 'base',
      fontWeight: kind === 'subheading' ? 'bold' : 'normal',
      color: '',
      alignment: activeSection.style.textAlign,
      lineSpacing: 'relaxed',
    };
    handleUpdateActive((sec) => ({ ...sec, textBlocks: [...sec.textBlocks, block] }));
  };

  return (
    <div className="space-y-5">
      {/* Page Selector & Preview Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#516382] dark:text-[#96AED6]">
            Target Page:
          </label>
          <select
            value={currentPage?.id || ''}
            onChange={(e) => {
              onSelectPageId(e.target.value);
              setActiveSectionId(null);
            }}
            className="h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-sm font-semibold text-[#071A3A] dark:text-white"
          >
            {draftBundle.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode(previewMode === 'section' ? 'none' : 'section')}
            disabled={!activeSection}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              previewMode === 'section'
                ? 'bg-[#0878F9] text-white'
                : 'bg-[#F1F7FF] dark:bg-[#0E2247] text-[#071A3A] dark:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Section</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(previewMode === 'page' ? 'none' : 'page')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              previewMode === 'page'
                ? 'bg-[#0878F9] text-white'
                : 'bg-[#F1F7FF] dark:bg-[#0E2247] text-[#071A3A] dark:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Full Page Sections</span>
          </button>
        </div>
      </div>

      {/* Live Preview Canvas */}
      {previewMode !== 'none' && (
        <div className="rounded-2xl border-2 border-[#0878F9] bg-white dark:bg-[#040E21] overflow-hidden shadow-lg">
          <div className="px-4 py-2 bg-[#0878F9] text-white text-xs font-bold flex items-center justify-between">
            <span>
              {previewMode === 'section'
                ? `Live Section Preview: ${activeSection?.label}`
                : `Live Page Sections Preview: ${currentPage?.title}`}
            </span>
            <button type="button" onClick={() => setPreviewMode('none')} className="underline cursor-pointer">
              Close Preview
            </button>
          </div>
          <div>
            {previewMode === 'section' && activeSection ? (
              <CmsSectionRenderer section={activeSection} />
            ) : sections.length > 0 ? (
              sections.map((s) => <CmsSectionRenderer key={s.id} section={s} />)
            ) : (
              <div className="p-8 text-center text-xs text-[#516382]">
                No custom sections added to this page yet. Add one from the template palette below.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Builder Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Section List (Drag & Drop) + Template Picker */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white">
                Page Sections ({sections.length})
              </h3>
              <span className="text-[11px] text-[#516382] dark:text-[#96AED6]">Drag to reorder</span>
            </div>

            {sections.length === 0 ? (
              <p className="text-xs text-[#516382] dark:text-[#96AED6] py-4 text-center">
                No custom Page Builder sections on {currentPage?.title}. Add any template below to
                append custom blocks to this page.
              </p>
            ) : (
              <ul className="space-y-2">
                {sections.map((sec, idx) => {
                  const isSelected = activeSection?.id === sec.id;
                  return (
                    <li
                      key={sec.id}
                      draggable
                      onDragStart={() => setDraggedIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropReorder(idx)}
                      onClick={() => setActiveSectionId(sec.id)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-[#0878F9] bg-[#EAF3FF]/60 dark:bg-[#10264D]'
                          : 'border-[#DCE8FB] dark:border-[#1B3562] bg-[#F8FBFF] dark:bg-[#07152E]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical className="w-4 h-4 text-[#6B7E9D] shrink-0 cursor-grab" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#071A3A] dark:text-white truncate">
                            {sec.label || sec.heading}
                          </p>
                          <p className="text-[10px] text-[#516382] dark:text-[#96AED6] uppercase">
                            {sec.type} {!sec.visible && '· Hidden'}
                          </p>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveSection(idx, -1)}
                          disabled={idx === 0}
                          className="w-6 h-6 rounded hover:bg-white dark:hover:bg-[#173361] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSection(idx, 1)}
                          disabled={idx === sections.length - 1}
                          className="w-6 h-6 rounded hover:bg-white dark:hover:bg-[#173361] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            commitSections(
                              sections.map((s) =>
                                s.id === sec.id ? { ...s, visible: !s.visible } : s
                              ),
                              `${sec.visible ? 'Hid' : 'Showed'} ${sec.label}`
                            )
                          }
                          className="w-6 h-6 rounded hover:bg-white dark:hover:bg-[#173361] flex items-center justify-center cursor-pointer"
                          title={sec.visible ? 'Hide section' : 'Show section'}
                        >
                          {sec.visible ? (
                            <Eye className="w-3 h-3 text-[#0878F9]" />
                          ) : (
                            <EyeOff className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateSection(sec)}
                          className="w-6 h-6 rounded hover:bg-white dark:hover:bg-[#173361] flex items-center justify-center cursor-pointer"
                          title="Duplicate section"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sec)}
                          className="w-6 h-6 rounded hover:bg-red-100 text-red-600 flex items-center justify-center cursor-pointer"
                          title="Delete section"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Add Reusable Section Templates */}
          <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071A3A] dark:text-white">
              Add Section Template
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[360px] overflow-y-auto pr-1">
              {SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => handleAddSection(tpl.type)}
                  className="text-left p-2.5 rounded-xl bg-[#F7FAFF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] hover:border-[#0878F9] transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#071A3A] dark:text-white">{tpl.label}</p>
                    <p className="text-[11px] text-[#516382] dark:text-[#96AED6] truncate">
                      {tpl.desc}
                    </p>
                  </div>
                  <Plus className="w-4 h-4 text-[#0878F9] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Section Editor */}
        <div className="lg:col-span-8">
          {!activeSection ? (
            <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-10 text-center space-y-2">
              <p className="text-base font-bold text-[#071A3A] dark:text-white">
                Select or Add a Section to Edit
              </p>
              <p className="text-xs text-[#516382] dark:text-[#96AED6]">
                Choose a template from the left panel to add headings, subheadings, paragraphs,
                images, buttons, and showcases to {currentPage?.title}.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-6">
              {/* Section Meta & Style */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-4 border-b border-[#E6EFFC] dark:border-[#193360]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Section Label</label>
                  <input
                    type="text"
                    value={activeSection.label}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({ ...s, label: e.target.value }))
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Background Style</label>
                  <select
                    value={activeSection.style.background}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        style: {
                          ...s.style,
                          background: e.target.value as CmsSection['style']['background'],
                        },
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="default">Default Canvas</option>
                    <option value="white">Crisp White</option>
                    <option value="soft-blue">Soft Light Blue</option>
                    <option value="navy">Deep Navy</option>
                    <option value="gradient">Himalayan Blue Gradient</option>
                    <option value="custom">Custom Color</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Layout &amp; Spacing</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={activeSection.style.layout}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          style: {
                            ...s.style,
                            layout: e.target.value as CmsSection['style']['layout'],
                          },
                        }))
                      }
                      className="h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    >
                      <option value="1-col">1 Column</option>
                      <option value="2-col">2 Columns</option>
                      <option value="cards">Cards</option>
                    </select>
                    <select
                      value={activeSection.style.padding}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          style: {
                            ...s.style,
                            padding: e.target.value as CmsSection['style']['padding'],
                          },
                        }))
                      }
                      className="h-9 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>
              </div>

              {activeSection.style.background === 'custom' && (
                <div className="flex items-center gap-3">
                  <label className="text-xs font-semibold">Custom Background Color:</label>
                  <input
                    type="color"
                    value={activeSection.style.customBackgroundColor || '#FFFFFF'}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        style: { ...s.style, customBackgroundColor: e.target.value },
                      }))
                    }
                    className="h-8 w-14 rounded cursor-pointer"
                  />
                </div>
              )}

              {/* Eyebrow & Main Heading */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0878F9]">
                  Heading &amp; Eyebrow
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Eyebrow Kicker</label>
                    <input
                      type="text"
                      value={activeSection.eyebrow}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({ ...s, eyebrow: e.target.value }))
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Main Heading</label>
                    <input
                      type="text"
                      value={activeSection.heading}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({ ...s, heading: e.target.value }))
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <select
                    value={activeSection.headingLevel}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        headingLevel: e.target.value as HeadingLevel,
                      }))
                    }
                    className="h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map((h) => (
                      <option key={h} value={h}>
                        {h.toUpperCase()}
                      </option>
                    ))}
                  </select>
                  <select
                    value={activeSection.headingSize}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        headingSize: e.target.value as FontSizeToken,
                      }))
                    }
                    className="h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="lg">Size: LG</option>
                    <option value="xl">Size: XL</option>
                    <option value="2xl">Size: 2XL</option>
                    <option value="3xl">Size: 3XL</option>
                  </select>
                  <select
                    value={activeSection.headingWeight}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        headingWeight: e.target.value as FontWeightToken,
                      }))
                    }
                    className="h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="semibold">SemiBold</option>
                    <option value="bold">Bold</option>
                    <option value="extrabold">ExtraBold</option>
                  </select>
                  <select
                    value={activeSection.style.textAlign}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({
                        ...s,
                        style: { ...s.style, textAlign: e.target.value as TextAlign },
                      }))
                    }
                    className="h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  >
                    <option value="left">Align Left</option>
                    <option value="center">Align Center</option>
                    <option value="right">Align Right</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Color (#hex)"
                    value={activeSection.headingColor}
                    onChange={(e) =>
                      handleUpdateActive((s) => ({ ...s, headingColor: e.target.value }))
                    }
                    className="h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                  />
                </div>
              </div>

              {/* Unlimited Subheadings, Paragraphs, Quotes, Captions & Highlights */}
              <div className="space-y-3 pt-3 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0878F9]">
                    Text Blocks ({activeSection.textBlocks.length})
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['subheading', 'paragraph', 'quote', 'highlight', 'caption'] as const).map(
                      (kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => addTextBlock(kind)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] hover:bg-[#0878F9] hover:text-white dark:hover:text-white text-[11px] font-semibold capitalize cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{kind}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {activeSection.textBlocks.map((block, bIdx) => (
                    <div
                      key={block.id}
                      className="p-3 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase text-[#0878F9]">
                          {block.kind} #{bIdx + 1}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {block.kind === 'subheading' && (
                            <select
                              value={block.headingLevel || 'h3'}
                              onChange={(e) =>
                                handleUpdateActive((s) => ({
                                  ...s,
                                  textBlocks: s.textBlocks.map((tb) =>
                                    tb.id === block.id
                                      ? { ...tb, headingLevel: e.target.value as HeadingLevel }
                                      : tb
                                  ),
                                }))
                              }
                              className="h-7 px-1.5 rounded bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[11px]"
                            >
                              {(['h2', 'h3', 'h4', 'h5', 'h6'] as const).map((h) => (
                                <option key={h} value={h}>
                                  {h.toUpperCase()}
                                </option>
                              ))}
                            </select>
                          )}
                          <select
                            value={block.fontSize}
                            onChange={(e) =>
                              handleUpdateActive((s) => ({
                                ...s,
                                textBlocks: s.textBlocks.map((tb) =>
                                  tb.id === block.id
                                    ? { ...tb, fontSize: e.target.value as FontSizeToken }
                                    : tb
                                ),
                              }))
                            }
                            className="h-7 px-1.5 rounded bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[11px]"
                          >
                            {(['xs', 'sm', 'base', 'lg', 'xl', '2xl'] as const).map((sz) => (
                              <option key={sz} value={sz}>
                                {sz}
                              </option>
                            ))}
                          </select>
                          <select
                            value={block.fontWeight}
                            onChange={(e) =>
                              handleUpdateActive((s) => ({
                                ...s,
                                textBlocks: s.textBlocks.map((tb) =>
                                  tb.id === block.id
                                    ? { ...tb, fontWeight: e.target.value as FontWeightToken }
                                    : tb
                                ),
                              }))
                            }
                            className="h-7 px-1.5 rounded bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[11px]"
                          >
                            <option value="normal">Normal</option>
                            <option value="medium">Medium</option>
                            <option value="semibold">SemiBold</option>
                            <option value="bold">Bold</option>
                          </select>
                          <select
                            value={block.alignment}
                            onChange={(e) =>
                              handleUpdateActive((s) => ({
                                ...s,
                                textBlocks: s.textBlocks.map((tb) =>
                                  tb.id === block.id
                                    ? { ...tb, alignment: e.target.value as TextAlign }
                                    : tb
                                ),
                              }))
                            }
                            className="h-7 px-1.5 rounded bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[11px]"
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                          <select
                            value={block.lineSpacing}
                            onChange={(e) =>
                              handleUpdateActive((s) => ({
                                ...s,
                                textBlocks: s.textBlocks.map((tb) =>
                                  tb.id === block.id
                                    ? { ...tb, lineSpacing: e.target.value as LineSpacingToken }
                                    : tb
                                ),
                              }))
                            }
                            className="h-7 px-1.5 rounded bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-[11px]"
                          >
                            <option value="tight">Tight</option>
                            <option value="normal">Normal</option>
                            <option value="relaxed">Relaxed</option>
                            <option value="loose">Loose</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateActive((s) => ({
                                ...s,
                                textBlocks: s.textBlocks.filter((tb) => tb.id !== block.id),
                              }))
                            }
                            className="text-red-600 p-1 cursor-pointer"
                            title="Remove block"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={block.kind === 'paragraph' ? 3 : 2}
                        value={block.text}
                        onChange={(e) =>
                          handleUpdateActive((s) => ({
                            ...s,
                            textBlocks: s.textBlocks.map((tb) =>
                              tb.id === block.id ? { ...tb, text: e.target.value } : tb
                            ),
                          }))
                        }
                        className="w-full p-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs sm:text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Images & Positioning */}
              <div className="space-y-3 pt-3 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0878F9]">
                    Section Images ({activeSection.images.length})
                  </h4>
                  <div className="flex items-center gap-2">
                    <select
                      value={activeSection.style.imagePosition}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          style: {
                            ...s.style,
                            imagePosition: e.target.value as CmsSection['style']['imagePosition'],
                          },
                        }))
                      }
                      className="h-7 px-2 rounded-md bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-[11px]"
                    >
                      <option value="right">Image Right</option>
                      <option value="left">Image Left</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateActive((s) => ({
                          ...s,
                          images: [
                            ...s.images,
                            {
                              id: generateId('img'),
                              url: draftBundle.appearance.branding.pageBannerImage,
                              alt: 'Section image',
                              caption: '',
                              position: 'right',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] text-[11px] font-semibold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Image</span>
                    </button>
                  </div>
                </div>

                {activeSection.images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="p-3 rounded-xl bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold">Image #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateActive((s) => ({
                            ...s,
                            images: s.images.filter((im) => im.id !== img.id),
                          }))
                        }
                        className="text-xs text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <ImageField
                      label="Image Source"
                      value={img.url}
                      onChange={(url, alt) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          images: s.images.map((im) =>
                            im.id === img.id ? { ...im, url, alt: alt || im.alt } : im
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Alt text"
                        value={img.alt}
                        onChange={(e) =>
                          handleUpdateActive((s) => ({
                            ...s,
                            images: s.images.map((im) =>
                              im.id === img.id ? { ...im, alt: e.target.value } : im
                            ),
                          }))
                        }
                        className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Caption (optional)"
                        value={img.caption}
                        onChange={(e) =>
                          handleUpdateActive((s) => ({
                            ...s,
                            images: s.images.map((im) =>
                              im.id === img.id ? { ...im, caption: e.target.value } : im
                            ),
                          }))
                        }
                        className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Buttons & Links */}
              <div className="space-y-3 pt-3 border-t border-[#E6EFFC] dark:border-[#193360]">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0878F9]">
                    Buttons &amp; Links ({activeSection.buttons.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateActive((s) => ({
                        ...s,
                        buttons: [
                          ...s.buttons,
                          {
                            id: generateId('btn'),
                            label: 'Action Button',
                            url: '/articles',
                            variant: 'primary',
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EAF3FF] dark:bg-[#112A58] text-[#0878F9] dark:text-[#63AAFF] text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Button</span>
                  </button>
                </div>

                {activeSection.buttons.map((btn) => (
                  <div key={btn.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={btn.label}
                      placeholder="Label"
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          buttons: s.buttons.map((b) =>
                            b.id === btn.id ? { ...b, label: e.target.value } : b
                          ),
                        }))
                      }
                      className="sm:col-span-4 h-8 px-2.5 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    />
                    <input
                      type="text"
                      value={btn.url}
                      placeholder="/articles or https://..."
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          buttons: s.buttons.map((b) =>
                            b.id === btn.id ? { ...b, url: e.target.value } : b
                          ),
                        }))
                      }
                      className="sm:col-span-4 h-8 px-2.5 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
                    />
                    <select
                      value={btn.variant}
                      onChange={(e) =>
                        handleUpdateActive((s) => ({
                          ...s,
                          buttons: s.buttons.map((b) =>
                            b.id === btn.id
                              ? { ...b, variant: e.target.value as 'primary' | 'secondary' | 'outline' }
                              : b
                          ),
                        }))
                      }
                      className="sm:col-span-3 h-8 px-2 rounded-lg bg-[#F4F8FF] dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
                    >
                      <option value="primary">Primary Blue</option>
                      <option value="secondary">Gold Accent</option>
                      <option value="outline">Outline</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateActive((s) => ({
                          ...s,
                          buttons: s.buttons.filter((b) => b.id !== btn.id),
                        }))
                      }
                      className="sm:col-span-1 text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Section"
        message={`Remove section "${deleteTarget?.label}" from ${currentPage?.title}?`}
        confirmLabel="Delete Section"
        onConfirm={() => {
          if (!deleteTarget) return;
          commitSections(
            sections.filter((s) => s.id !== deleteTarget.id),
            `Deleted ${deleteTarget.label}`
          );
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
