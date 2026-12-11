import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eye,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Table,
  Underline,
} from 'lucide-react';
import { sanitizeRichHtml, isSafeUrl } from '../../utils/sanitize';
import { MediaPickerModal } from './MediaPickerModal';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'visual' | 'html' | 'preview'>('visual');
  const [mediaOpen, setMediaOpen] = useState(false);

  // Sync external value changes into contentEditable only when different
  useEffect(() => {
    if (mode === 'visual' && editorRef.current) {
      const sanitized = sanitizeRichHtml(value);
      if (editorRef.current.innerHTML !== sanitized) {
        editorRef.current.innerHTML = sanitized;
      }
    }
  }, [value, mode]);

  const emitChange = () => {
    if (!editorRef.current) return;
    onChange(sanitizeRichHtml(editorRef.current.innerHTML));
  };

  const exec = (command: string, arg?: string) => {
    if (mode !== 'visual') return;
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  const handleHeadingChange = (tag: string) => {
    exec('formatBlock', `<${tag}>`);
  };

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [imgCaptionPrompt, setImgCaptionPrompt] = useState('');

  const insertLink = () => {
    if (!isSafeUrl(linkUrl)) return;
    exec('createLink', linkUrl.trim());
    setLinkModalOpen(false);
    setLinkUrl('https://');
  };

  const insertTable = () => {
    const tableHtml = `
      <table>
        <thead>
          <tr><th>Column 1</th><th>Column 2</th><th>Column 3</th></tr>
        </thead>
        <tbody>
          <tr><td>Entry A</td><td>Details</td><td>Notes</td></tr>
          <tr><td>Entry B</td><td>Details</td><td>Notes</td></tr>
        </tbody>
      </table><p><br/></p>
    `;
    exec('insertHTML', tableHtml);
  };

  const insertCodeBlock = () => {
    exec('insertHTML', '<pre><code>// Add code or snippet here</code></pre><p><br/></p>');
  };

  const insertImageHtml = (url: string, alt: string, caption: string) => {
    const safeUrl = isSafeUrl(url, true) ? url : '';
    if (!safeUrl) return;
    const safeAlt = alt.replace(/"/g, '&quot;');
    const safeCap = caption.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const figureHtml = safeCap
      ? `<figure><img src="${safeUrl}" alt="${safeAlt}" /><figcaption>${safeCap}</figcaption></figure><p><br/></p>`
      : `<figure><img src="${safeUrl}" alt="${safeAlt}" /></figure><p><br/></p>`;
    exec('insertHTML', figureHtml);
  };

  return (
    <div className="rounded-xl border border-[#DCE8FB] dark:border-[#1E3A6E] bg-white dark:bg-[#07152E] overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#E6EFFC] dark:border-[#193360] bg-[#F6FAFF] dark:bg-[#0B1D3F]">
        <div className="flex flex-wrap items-center gap-1">
          <select
            aria-label="Text block format"
            onChange={(e) => handleHeadingChange(e.target.value)}
            defaultValue="p"
            disabled={mode !== 'visual'}
            className="h-8 px-2 rounded-lg bg-white dark:bg-[#0E2247] border border-[#DCE8FB] dark:border-[#21427B] text-xs font-semibold text-[#071A3A] dark:text-white focus:outline-none"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="h5">Heading 5</option>
            <option value="h6">Heading 6</option>
          </select>

          <div className="w-px h-5 bg-[#DCE8FB] dark:bg-[#1E3A6E] mx-1" />

          <button
            type="button"
            title="Bold"
            onClick={() => exec('bold')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => exec('italic')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Underline"
            onClick={() => exec('underline')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-5 bg-[#DCE8FB] dark:bg-[#1E3A6E] mx-1" />

          <button
            type="button"
            title="Align Left"
            onClick={() => exec('justifyLeft')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Align Center"
            onClick={() => exec('justifyCenter')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Align Right"
            onClick={() => exec('justifyRight')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-5 bg-[#DCE8FB] dark:bg-[#1E3A6E] mx-1" />

          <button
            type="button"
            title="Bullet List"
            onClick={() => exec('insertUnorderedList')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => exec('insertOrderedList')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Blockquote"
            onClick={() => exec('formatBlock', '<blockquote>')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Insert Hyperlink"
            onClick={() => setLinkModalOpen((prev) => !prev)}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Insert Image"
            onClick={() => setMediaOpen(true)}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Insert Table"
            onClick={insertTable}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Table className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Horizontal Separator"
            onClick={() => exec('insertHorizontalRule')}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Code Block"
            onClick={insertCodeBlock}
            className="w-8 h-8 rounded-lg hover:bg-[#EAF2FE] dark:hover:bg-[#132B57] flex items-center justify-center text-[#071A3A] dark:text-white cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#EAF2FE] dark:bg-[#10264D]">
          {(['visual', 'html', 'preview'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                mode === m
                  ? 'bg-[#0878F9] text-white'
                  : 'text-[#172B4D] dark:text-[#A9C2E8] hover:text-[#0878F9]'
              }`}
            >
              {m === 'preview' ? (
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Preview
                </span>
              ) : (
                m
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Link Insertion Popover */}
      {linkModalOpen && (
        <div className="px-3 py-2 bg-[#F1F7FF] dark:bg-[#0D2145] border-b border-[#DCE8FB] dark:border-[#1C3A70] flex flex-wrap items-center gap-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com or /articles"
            className="flex-1 min-w-[200px] h-8 px-3 rounded-lg bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#24447A] text-xs text-[#071A3A] dark:text-white"
          />
          <button
            type="button"
            onClick={insertLink}
            className="px-3 py-1.5 rounded-lg bg-[#0878F9] text-white text-xs font-semibold cursor-pointer"
          >
            Apply Link
          </button>
          <button
            type="button"
            onClick={() => setLinkModalOpen(false)}
            className="px-2.5 py-1.5 rounded-lg text-xs text-[#516382] dark:text-[#96AED6] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Optional Caption Input when inserting image */}
      <div className="px-3 py-1.5 bg-[#FAFBFD] dark:bg-[#091834] border-b border-[#EDF3FD] dark:border-[#162F59] flex items-center gap-2 text-xs">
        <span className="text-[#516382] dark:text-[#96AED6] shrink-0">Next image caption (optional):</span>
        <input
          type="text"
          value={imgCaptionPrompt}
          onChange={(e) => setImgCaptionPrompt(e.target.value)}
          placeholder="Caption for inserted image..."
          className="flex-1 h-7 px-2.5 rounded-md bg-white dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs text-[#071A3A] dark:text-white"
        />
      </div>

      {/* Editor Surface */}
      {mode === 'visual' && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          className="cms-rich-content min-h-[320px] max-h-[540px] overflow-y-auto p-4 sm:p-5 text-sm sm:text-[15px] text-[#172B4D] dark:text-[#E6EFFC] focus:outline-none"
        />
      )}

      {mode === 'html' && (
        <textarea
          value={value}
          onChange={(e) => onChange(sanitizeRichHtml(e.target.value))}
          rows={14}
          className="w-full p-4 font-mono text-xs bg-[#040E21] text-[#D7E6FF] focus:outline-none"
        />
      )}

      {mode === 'preview' && (
        <div
          className="cms-rich-content min-h-[320px] p-5 text-sm sm:text-base text-[#172B4D] dark:text-[#D7E4FA]"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(value) }}
        />
      )}

      <MediaPickerModal
        open={mediaOpen}
        acceptKind="image"
        title="Insert Image into Article"
        onSelect={(item) => {
          insertImageHtml(item.url, item.alt || item.name, imgCaptionPrompt);
          setImgCaptionPrompt('');
        }}
        onClose={() => setMediaOpen(false)}
      />
    </div>
  );
}
