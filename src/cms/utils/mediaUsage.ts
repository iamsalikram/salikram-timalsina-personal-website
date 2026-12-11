import type { CmsSiteBundle } from '../types';

export interface MediaUsageReference {
  module: string;
  label: string;
}

export function findMediaUsage(bundle: CmsSiteBundle, mediaUrl: string): MediaUsageReference[] {
  if (!mediaUrl) return [];
  const refs: MediaUsageReference[] = [];

  if (bundle.homeConfig.hero.personalPhoto === mediaUrl) {
    refs.push({ module: 'Homepage', label: 'Hero Personal Photo' });
  }
  if (bundle.homeConfig.hero.backgroundImage === mediaUrl) {
    refs.push({ module: 'Homepage', label: 'Hero Background Image' });
  }
  if (bundle.homeConfig.hero.decorativePineImage === mediaUrl) {
    refs.push({ module: 'Homepage', label: 'Hero Decorative Pine Image' });
  }
  bundle.homeConfig.exploreWorld.pillars.forEach((p) => {
    if (p.image === mediaUrl) {
      refs.push({ module: 'Homepage', label: `Explore World Pillar: ${p.label}` });
    }
  });

  if (bundle.aboutContent.portraitImage === mediaUrl) {
    refs.push({ module: 'About Page', label: 'Who Am I Portrait' });
  }

  bundle.pages.forEach((page) => {
    if (page.featuredImage === mediaUrl) {
      refs.push({ module: 'Pages', label: `${page.title} — Featured Image` });
    }
    if (page.hero.image === mediaUrl) {
      refs.push({ module: 'Pages', label: `${page.title} — Hero Banner` });
    }
    if (page.seo.ogImage === mediaUrl) {
      refs.push({ module: 'SEO', label: `${page.title} — Social Sharing Image` });
    }
    page.sections.forEach((sec) => {
      sec.images.forEach((img) => {
        if (img.url === mediaUrl) {
          refs.push({ module: 'Page Builder', label: `${page.title} → ${sec.label || sec.type}` });
        }
      });
    });
  });

  bundle.articles.forEach((art) => {
    if (art.image === mediaUrl) {
      refs.push({ module: 'Articles', label: art.title });
    } else if (art.contentHtml.includes(mediaUrl)) {
      refs.push({ module: 'Articles (Body)', label: art.title });
    }
  });

  bundle.videos.forEach((vid) => {
    if (vid.thumbnail === mediaUrl) {
      refs.push({ module: 'Videos', label: vid.title });
    }
  });

  bundle.gallery.forEach((photo) => {
    if (photo.image === mediaUrl) {
      refs.push({ module: 'Gallery', label: photo.title });
    }
  });

  bundle.documents.forEach((doc) => {
    if (doc.downloadUrl === mediaUrl || doc.thumbnail === mediaUrl) {
      refs.push({ module: 'Documents', label: doc.title });
    }
  });

  if (bundle.headerConfig.mainLogo === mediaUrl || bundle.headerConfig.altLogo === mediaUrl) {
    refs.push({ module: 'Header', label: 'Header Logo' });
  }
  if (bundle.footerConfig.footerLogo === mediaUrl) {
    refs.push({ module: 'Footer', label: 'Footer Logo' });
  }

  bundle.socialLinks.forEach((soc) => {
    if (soc.previewImage === mediaUrl) {
      refs.push({ module: 'Social Media', label: `${soc.platform} Preview Card` });
    }
  });

  const b = bundle.appearance.branding;
  if (b.mainLogo === mediaUrl) refs.push({ module: 'Appearance', label: 'Main Logo' });
  if (b.altLogo === mediaUrl) refs.push({ module: 'Appearance', label: 'Alternative Logo' });
  if (b.favicon === mediaUrl) refs.push({ module: 'Appearance', label: 'Favicon' });
  if (b.profilePhoto === mediaUrl) refs.push({ module: 'Appearance', label: 'Profile Photo' });
  if (b.defaultArticleImage === mediaUrl) refs.push({ module: 'Appearance', label: 'Default Article Image' });
  if (b.heroBgImage === mediaUrl) refs.push({ module: 'Appearance', label: 'Hero Background' });
  if (b.pageBannerImage === mediaUrl) refs.push({ module: 'Appearance', label: 'Page Banner' });

  if (bundle.seoSettings.defaultOgImage === mediaUrl) {
    refs.push({ module: 'SEO Settings', label: 'Default Sharing Image' });
  }

  return refs;
}
