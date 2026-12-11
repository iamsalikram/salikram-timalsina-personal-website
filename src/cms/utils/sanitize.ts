const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Validates URLs to block javascript:, vbscript:, and unsafe data: URI injection.
 * Allows relative paths (/..., #..., ?...), blob: URLs, idb:// references, and safe image data URIs.
 */
export function isSafeUrl(raw: string | undefined | null, allowImageDataUri = false): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('?') ||
    trimmed.startsWith('idb://') ||
    trimmed.startsWith('blob:')
  ) {
    return true;
  }

  if (allowImageDataUri && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeUrl(raw: string | undefined | null, fallback = '#'): string {
  return isSafeUrl(raw, true) ? (raw as string).trim() : fallback;
}

/**
 * Converts standard YouTube or Vimeo watch/share links into safe embed URLs.
 */
export function parseVideoEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || !isSafeUrl(trimmed)) return '';

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();

    if (host.includes('youtube.com')) {
      if (url.pathname.startsWith('/embed/')) {
        return `https://www.youtube.com${url.pathname}`;
      }
      if (url.pathname.startsWith('/shorts/')) {
        const id = url.pathname.split('/')[2];
        if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
      }
      const v = url.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
    }

    if (host === 'youtu.be') {
      const id = url.pathname.replace('/', '').trim();
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
    }

    if (host.includes('vimeo.com')) {
      if (host === 'player.vimeo.com' && url.pathname.startsWith('/video/')) {
        return `https://player.vimeo.com${url.pathname}`;
      }
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }

    return trimmed;
  } catch {
    return '';
  }
}

const ALLOWED_HTML_TAGS = new Set([
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'A',
  'IMG',
  'FIGURE',
  'FIGCAPTION',
  'TABLE',
  'THEAD',
  'TBODY',
  'TR',
  'TH',
  'TD',
  'HR',
  'PRE',
  'CODE',
  'SPAN',
  'DIV',
]);

/**
 * Sanitizes rich text HTML authored in the CMS editor using DOMParser.
 * Strips script/iframe/style tags, removes all on* event attributes, and validates href/src protocols.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const walk = (parent: Element) => {
    const children = Array.from(parent.children);
    for (const el of children) {
      if (!ALLOWED_HTML_TAGS.has(el.tagName)) {
        el.remove();
        continue;
      }

      // Clean attributes
      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (name.startsWith('on') || name === 'style' || name === 'srcdoc') {
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === 'href') {
          if (!isSafeUrl(attr.value, false)) {
            el.setAttribute('href', '#');
          } else if (/^https?:\/\//i.test(attr.value)) {
            el.setAttribute('rel', 'noopener noreferrer');
            el.setAttribute('target', '_blank');
          }
          continue;
        }
        if (name === 'src') {
          if (!isSafeUrl(attr.value, true)) {
            el.removeAttribute('src');
          }
          continue;
        }
        if (name === 'class') {
          // Allow safe alignment/editor classes only
          const safeClasses = attr.value
            .split(/\s+/)
            .filter((c) => /^text-(left|center|right|justify)$/.test(c));
          if (safeClasses.length > 0) {
            el.setAttribute('class', safeClasses.join(' '));
          } else {
            el.removeAttribute('class');
          }
          continue;
        }
        if (!['alt', 'title', 'target', 'rel', 'colspan', 'rowspan'].includes(name)) {
          el.removeAttribute(attr.name);
        }
      }

      walk(el);
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
