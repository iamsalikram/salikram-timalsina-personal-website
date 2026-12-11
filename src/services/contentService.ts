import type { ContactFormPayload, NewsletterPayload } from '../types/content';

export interface ServiceResult {
  ok: boolean;
  message: string;
}

const CONTACT_STORAGE_KEY = 'salikram_contact_submissions_preview';
const NEWSLETTER_STORAGE_KEY = 'salikram_newsletter_subscribers_preview';

export const contentService = {
  async submitContactForm(payload: ContactFormPayload): Promise<ServiceResult> {
    await new Promise((resolve) => setTimeout(resolve, 550));
    try {
      const existingRaw = localStorage.getItem(CONTACT_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        ...payload,
        submittedAt: new Date().toISOString(),
        status: 'queued-local-preview',
      });
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(existing.slice(0, 20)));
      return {
        ok: true,
        message:
          'Thank you for reaching out! Your message has been recorded in this preview interface (email delivery will connect in Phase 2).',
      };
    } catch {
      return {
        ok: false,
        message: 'Unable to save your message locally. Please email salikramtimal@gmail.com directly.',
      };
    }
  },

  async subscribeNewsletter(payload: NewsletterPayload): Promise<ServiceResult> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    try {
      const normalized = payload.email.trim().toLowerCase();
      const existingRaw = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
      const existing: string[] = existingRaw ? JSON.parse(existingRaw) : [];
      if (existing.includes(normalized)) {
        return {
          ok: true,
          message: 'You are already subscribed for future updates.',
        };
      }
      existing.unshift(normalized);
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify(existing.slice(0, 50)));
      return {
        ok: true,
        message: 'Subscribed! You will receive new articles, travel stories, and resources.',
      };
    } catch {
      return {
        ok: false,
        message: 'Subscription could not be saved right now. Please try again.',
      };
    }
  },
};
