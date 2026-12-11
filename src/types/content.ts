export type ContentCategory = string;

export interface ProfileData {
  name: string;
  tagline: string;
  slogan: string;
  greeting: string;
  heroQuote: string;
  heroIntro: string;
  heroRightScriptTop: string;
  heroRightScriptBottom: string;
  whoAmIText: string;
  email: string;
  location: string;
  domain: string;
}

export interface SocialLink {
  id: string;
  name: 'YouTube' | 'Facebook' | 'Instagram' | 'TikTok' | 'Threads' | 'LinkedIn';
  url: string;
  handle: string;
}

export interface SocialEmbedConfig {
  embedUrl: string;
  requiresConfiguration: boolean;
  configurationNote: string;
}

export interface SocialShowcasePlatform {
  id: string;
  platform: 'Facebook' | 'Instagram' | 'TikTok' | 'YouTube';
  handle: string;
  profileUrl: string;
  activitySummary: string;
  ctaLabel: string;
  accentBg: string;
  accentText: string;
  previewImage?: string;
  previewLabel?: string;
  embedConfig: SocialEmbedConfig;
}

export interface UpdateTickerItem {
  id: string;
  badge: string;
  text: string;
  route: string;
  kind: 'article' | 'video' | 'gallery' | 'document';
  active: boolean;
}

export type UnifiedArticleCategory =
  | 'Travel'
  | 'Adventure'
  | 'Productivity'
  | 'Mindset'
  | 'Nature'
  | 'Guides'
  | 'Technology';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: UnifiedArticleCategory;
  publishedAt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  author: string;
  location?: string;
  featuredOnHome?: boolean;
  body: string[];
  keyTakeaways?: string[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: 'Temples & Culture' | 'Lakes & Valleys' | 'Himalayan Peaks' | 'Sunsets';
  location: string;
  capturedAt: string;
  cameraMeta: string;
  image: string;
  imageAlt: string;
}

export type DocumentFormat = 'PDF' | 'DOC' | 'XLS';

export interface DocumentResource {
  id: string;
  title: string;
  format: DocumentFormat;
  fileSize: string;
  category: 'Travel' | 'Writing' | 'Planning';
  description: string;
  updatedAt: string;
  downloadCount: number;
  previewSections: string[];
  placeholderFileRef: string;
  availableForDirectDownload: boolean;
}

export interface VideoItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: 'Travel Vlogs' | 'Creator Tips' | 'Himalayan Diaries';
  publishedAt: string;
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  highlights: string[];
  isSamplePreview: boolean;
}

export interface ContactFormPayload {
  name: string;
  email: string;
  message: string;
}

export interface NewsletterPayload {
  email: string;
}
