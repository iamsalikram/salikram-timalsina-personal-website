export type PublishStatus = 'published' | 'draft';
export type PageStatus = 'published' | 'draft' | 'hidden';

export interface CmsSeoMeta {
  title: string;
  description: string;
  ogImage: string;
  canonicalUrl?: string;
}

export type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type TextAlign = 'left' | 'center' | 'right';
export type FontSizeToken = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';
export type FontWeightToken = 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
export type LineSpacingToken = 'tight' | 'normal' | 'relaxed' | 'loose';

export interface CmsTextBlock {
  id: string;
  kind: 'subheading' | 'paragraph' | 'quote' | 'caption' | 'highlight';
  headingLevel?: HeadingLevel;
  text: string;
  fontSize: FontSizeToken;
  fontWeight: FontWeightToken;
  color: string;
  alignment: TextAlign;
  lineSpacing: LineSpacingToken;
}

export interface CmsSectionImage {
  id: string;
  url: string;
  alt: string;
  caption: string;
  position: 'left' | 'right' | 'top' | 'bottom' | 'center';
}

export interface CmsSectionButton {
  id: string;
  label: string;
  url: string;
  variant: 'primary' | 'secondary' | 'outline';
  openInNewTab?: boolean;
}

export interface CmsSectionLink {
  id: string;
  label: string;
  url: string;
  openInNewTab?: boolean;
}

export type CmsSectionType =
  | 'hero'
  | 'text'
  | 'heading-subheading'
  | 'image-text'
  | 'image-gallery'
  | 'article-showcase'
  | 'video-showcase'
  | 'document-showcase'
  | 'social-showcase'
  | 'updates-ticker'
  | 'featured-content'
  | 'cta'
  | 'custom';

export interface CmsSection {
  id: string;
  type: CmsSectionType;
  label: string;
  visible: boolean;
  order: number;
  eyebrow: string;
  heading: string;
  headingLevel: HeadingLevel;
  headingColor: string;
  headingSize: FontSizeToken;
  headingWeight: FontWeightToken;
  textBlocks: CmsTextBlock[];
  images: CmsSectionImage[];
  buttons: CmsSectionButton[];
  links: CmsSectionLink[];
  style: {
    background: 'default' | 'white' | 'soft-blue' | 'navy' | 'gradient' | 'custom';
    customBackgroundColor: string;
    textAlign: TextAlign;
    imagePosition: 'right' | 'left' | 'top' | 'bottom' | 'background';
    padding: 'compact' | 'normal' | 'spacious';
    layout: '1-col' | '2-col' | 'cards' | 'bento' | 'banner';
  };
  showcaseConfig?: {
    maxItems: number;
    selectedIds: string[];
  };
}

export interface CmsPageHero {
  title: string;
  subtitle: string;
  quote: string;
  image: string;
  imageAlt: string;
  textAlign: TextAlign;
  imagePosition: 'right' | 'left';
}

export interface CmsPage {
  id: string;
  systemKey?:
    | 'home'
    | 'about'
    | 'articles'
    | 'videos'
    | 'gallery'
    | 'documents'
    | 'contact'
    | 'privacy-policy'
    | 'terms-of-service';
  title: string;
  slug: string;
  description: string;
  featuredImage: string;
  status: PageStatus;
  order: number;
  isSystemPage: boolean;
  hero: CmsPageHero;
  sections: CmsSection[];
  seo: CmsSeoMeta;
  updatedAt: string;
  publishedAt?: string;
}

export interface CmsHomeConfig {
  hero: {
    visible: boolean;
    greeting: string;
    name: string;
    tagline: string;
    mainHeading: string;
    quote: string;
    intro: string;
    personalPhoto: string;
    personalPhotoAlt: string;
    backgroundImage: string;
    decorativePineImage: string;
    rightScriptTop: string;
    rightScriptBottom: string;
    primaryButtonLabel: string;
    primaryButtonUrl: string;
    secondaryButtonLabel: string;
    secondaryButtonAction: 'watch-modal' | 'link';
    secondaryButtonUrl: string;
    textAlignment: TextAlign;
    imagePosition: 'right' | 'left';
    layout: 'split' | 'centered';
  };
  exploreWorld: {
    visible: boolean;
    heading: string;
    slogan: string;
    pillars: {
      id: string;
      label: string;
      subtitle: string;
      image: string;
      href: string;
      kind: 'articles' | 'videos' | 'gallery' | 'documents';
    }[];
  };
  ticker: {
    visible: boolean;
    badgeLabel: string;
    speedSeconds: number;
    appearance: 'soft-blue' | 'navy' | 'gold-accent';
  };
  articlesSection: {
    visible: boolean;
    heading: string;
    description: string;
    linkLabel: string;
    maxItems: number;
    layout: 'grid-4' | 'grid-3' | 'grid-2';
    featuredIds: string[];
  };
  videosSection: {
    visible: boolean;
    heading: string;
    description: string;
    linkLabel: string;
    maxItems: number;
    layout: 'grid-3' | 'grid-2';
    featuredIds: string[];
  };
  gallerySection: {
    visible: boolean;
    heading: string;
    description: string;
    linkLabel: string;
    maxItems: number;
    layout: 'bento' | 'grid-3' | 'grid-4';
    featuredIds: string[];
  };
  documentsSection: {
    visible: boolean;
    heading: string;
    description: string;
    linkLabel: string;
    maxItems: number;
    featuredIds: string[];
  };
  socialSection: {
    visible: boolean;
    heading: string;
    description: string;
    layout: 'sidebar' | 'compact';
    featuredIds: string[];
  };
  highlightsSection: {
    visible: boolean;
    heading: string;
  };
}

export interface CmsArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  contentHtml: string;
  body: string[];
  keyTakeaways: string[];
  category: string;
  tags: string[];
  author: string;
  location: string;
  publishedAt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  featuredOnHome: boolean;
  order: number;
  status: PublishStatus;
  seo: CmsSeoMeta;
  updatedAt: string;
}

export interface CmsVideo {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publishedAt: string;
  duration: string;
  thumbnail: string;
  thumbnailAlt: string;
  videoUrl: string;
  embedUrl: string;
  highlights: string[];
  featured: boolean;
  order: number;
  status: PublishStatus;
  updatedAt: string;
}

export interface CmsGalleryPhoto {
  id: string;
  title: string;
  caption: string;
  description: string;
  alt: string;
  category: string;
  album: string;
  location: string;
  capturedAt: string;
  cameraMeta: string;
  image: string;
  mediaId?: string;
  featured: boolean;
  visible: boolean;
  order: number;
  status: PublishStatus;
  updatedAt: string;
}

export type CmsDocumentFormat =
  | 'PDF'
  | 'DOC'
  | 'DOCX'
  | 'XLS'
  | 'XLSX'
  | 'PPT'
  | 'PPTX'
  | 'TXT'
  | 'OTHER';

export interface CmsDocument {
  id: string;
  title: string;
  description: string;
  format: CmsDocumentFormat;
  iconType: 'pdf' | 'doc' | 'sheet' | 'slide' | 'text';
  thumbnail?: string;
  fileSize: string;
  category: string;
  downloadLabel: string;
  downloadUrl: string;
  mediaId?: string;
  fileName: string;
  mimeType?: string;
  previewSections: string[];
  downloadCount: number;
  updatedAt: string;
  status: PublishStatus;
  availableForDirectDownload: boolean;
}

export interface CmsMediaItem {
  id: string;
  name: string;
  fileName: string;
  mimeType: string;
  kind: 'image' | 'document';
  size: number;
  folder: string;
  alt: string;
  description: string;
  url: string;
  isUploadedBlob: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CmsNavItem {
  id: string;
  label: string;
  to: string;
  visible: boolean;
  order: number;
  openInNewTab?: boolean;
}

export interface CmsHeaderConfig {
  mainLogo: string;
  altLogo: string;
  useCustomLogo: boolean;
  siteName: string;
  tagline: string;
  showTagline: boolean;
  navItems: CmsNavItem[];
  searchPlaceholder: string;
  showSearch: boolean;
  showThemeToggle: boolean;
  backgroundColor: string;
  darkBackgroundColor: string;
  appearance: 'glass' | 'solid' | 'minimal';
}

export interface CmsFooterLink {
  id: string;
  label: string;
  to: string;
  visible: boolean;
  order: number;
}

export interface CmsFooterConfig {
  footerLogo: string;
  useCustomLogo: boolean;
  siteName: string;
  tagline: string;
  intro: string;
  usefulLinksHeading: string;
  usefulLinks: CmsFooterLink[];
  socialHeading: string;
  newsletterHeading: string;
  newsletterDescription: string;
  newsletterPlaceholder: string;
  newsletterButtonLabel: string;
  copyrightText: string;
  legalLinks: CmsFooterLink[];
  backgroundColor: string;
  textColor: string;
  layoutColumns: '3-col' | '4-col';
  showAdminEntryLink: boolean;
}

export type SocialPlatformName =
  | 'YouTube'
  | 'Facebook'
  | 'Instagram'
  | 'TikTok'
  | 'LinkedIn'
  | 'Threads'
  | 'Other';

export interface CmsSocialPlatform {
  id: string;
  platform: SocialPlatformName;
  profileName: string;
  handle: string;
  profileUrl: string;
  iconName: SocialPlatformName;
  ctaLabel: string;
  activitySummary: string;
  previewImage: string;
  previewLabel: string;
  embedUrl: string;
  visible: boolean;
  featuredOnHome: boolean;
  order: number;
}

export interface CmsTickerItem {
  id: string;
  badge: string;
  text: string;
  route: string;
  kind: 'article' | 'video' | 'gallery' | 'document' | 'external';
  active: boolean;
  publishedAt: string;
  order: number;
}

export interface CmsAppearanceConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    headingLight: string;
    headingDark: string;
    bodyLight: string;
    bodyDark: string;
    bgLight: string;
    bgDark: string;
    cardLight: string;
    cardDark: string;
    footerBg: string;
    borderLight: string;
    borderDark: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseFontSize: '15px' | '16px' | '17px';
    headingWeight: '700' | '800';
    lineHeight: '1.5' | '1.65' | '1.75';
  };
  branding: {
    mainLogo: string;
    altLogo: string;
    favicon: string;
    profilePhoto: string;
    defaultArticleImage: string;
    heroBgImage: string;
    pageBannerImage: string;
  };
  layout: {
    cardStyle: 'bordered' | 'elevated' | 'soft';
    borderRadius: 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl';
    shadowLevel: 'none' | 'sm' | 'md';
    sectionSpacing: 'compact' | 'normal' | 'spacious';
    containerWidth: '1200px' | '1320px' | '1440px';
    buttonStyle: 'pill' | 'rounded';
    imageFit: 'cover' | 'contain';
    defaultTheme: 'system' | 'light' | 'dark';
  };
}

export interface CmsSeoSettings {
  siteTitle: string;
  siteDescription: string;
  defaultOgImage: string;
  canonicalBaseUrl: string;
  defaultAltTextSuffix: string;
}

export interface CmsGeneralSettings {
  siteName: string;
  siteUrl: string;
  adminSubdomainUrl: string;
  tagline: string;
  contactEmail: string;
  location: string;
  defaultLanguage: string;
  timezone: string;
  dateFormat: string;
  copyrightYear: string;
  defaultAuthor: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  publicVisibility: 'public' | 'maintenance';
}

export interface CmsAboutContent {
  whoAmIHeading: string;
  whoAmIParagraph1: string;
  whoAmIParagraph2: string;
  portraitImage: string;
  portraitImageAlt: string;
  primaryBtnLabel: string;
  primaryBtnUrl: string;
  secondaryBtnLabel: string;
  secondaryBtnUrl: string;
  whatIDoHeading: string;
  whatIDoItems: {
    id: string;
    title: string;
    subtitle: string;
    icon: 'pen' | 'video' | 'file' | 'compass';
    route: string;
  }[];
}

export interface CmsContactContent {
  formHeading: string;
  submitLabel: string;
  infoHeading: string;
  emailLabel: string;
  locationLabel: string;
  socialHeading: string;
}

export interface CmsLegalContent {
  privacyBadge: string;
  privacyHeading: string;
  privacyUpdated: string;
  privacyNotice: string;
  privacySections: { id: string; heading: string; body: string }[];
  termsBadge: string;
  termsHeading: string;
  termsUpdated: string;
  termsNotice: string;
  termsSections: { id: string; heading: string; body: string }[];
}

export interface CmsActivityItem {
  id: string;
  action: string;
  module: string;
  detail: string;
  timestamp: string;
}

export interface CmsSiteBundle {
  version: number;
  lastSavedAt: string;
  lastPublishedAt: string;
  pages: CmsPage[];
  homeConfig: CmsHomeConfig;
  aboutContent: CmsAboutContent;
  contactContent: CmsContactContent;
  legalContent: CmsLegalContent;
  articles: CmsArticle[];
  videos: CmsVideo[];
  gallery: CmsGalleryPhoto[];
  galleryAlbums: string[];
  documents: CmsDocument[];
  media: CmsMediaItem[];
  headerConfig: CmsHeaderConfig;
  footerConfig: CmsFooterConfig;
  socialLinks: CmsSocialPlatform[];
  updatesTicker: CmsTickerItem[];
  appearance: CmsAppearanceConfig;
  seoSettings: CmsSeoSettings;
  generalSettings: CmsGeneralSettings;
  activityLog: CmsActivityItem[];
}

export interface AdminSession {
  username: string;
  email: string;
  loggedInAt: string;
  rememberMe: boolean;
}
