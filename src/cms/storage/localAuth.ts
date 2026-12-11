import type { AdminSession } from '../types';

const SESSION_LOCAL_KEY = 'salikram_cms_admin_session';
const SESSION_TAB_KEY = 'salikram_cms_admin_session_tab';
const CREDS_KEY = 'salikram_cms_admin_creds_v1';

export interface LocalAdminAccount {
  username: string;
  email: string;
  password: string;
}

const DEFAULT_LOCAL_ACCOUNT: LocalAdminAccount = {
  username: 'salikram',
  email: 'admin@salikramtimalsina.com.np',
  password: 'Admin@2025',
};

export function getLocalAdminAccount(): LocalAdminAccount {
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalAdminAccount>;
      if (parsed.username && parsed.email && parsed.password) {
        return {
          username: parsed.username,
          email: parsed.email,
          password: parsed.password,
        };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_LOCAL_ACCOUNT;
}

export function updateLocalAdminAccount(next: LocalAdminAccount): void {
  localStorage.setItem(CREDS_KEY, JSON.stringify(next));
}

export function getDefaultDemoCredentials(): { username: string; email: string; password: string } {
  return DEFAULT_LOCAL_ACCOUNT;
}

export function getActiveAdminSession(): AdminSession | null {
  try {
    const tabRaw = sessionStorage.getItem(SESSION_TAB_KEY);
    if (tabRaw) {
      return JSON.parse(tabRaw) as AdminSession;
    }
    const localRaw = localStorage.getItem(SESSION_LOCAL_KEY);
    if (localRaw) {
      return JSON.parse(localRaw) as AdminSession;
    }
  } catch {
    // ignore corrupted session
  }
  return null;
}

export function loginAdminLocal(
  identifier: string,
  password: string,
  rememberMe: boolean
): { ok: true; session: AdminSession } | { ok: false; error: string } {
  const trimmedId = identifier.trim().toLowerCase();
  if (!trimmedId) {
    return { ok: false, error: 'Please enter your admin email or username.' };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const account = getLocalAdminAccount();
  const matchesIdentifier =
    trimmedId === account.email.toLowerCase() || trimmedId === account.username.toLowerCase();

  if (!matchesIdentifier || password !== account.password) {
    return { ok: false, error: 'Invalid email/username or password.' };
  }

  const session: AdminSession = {
    username: account.username,
    email: account.email,
    loggedInAt: new Date().toISOString(),
    rememberMe,
  };

  sessionStorage.removeItem(SESSION_TAB_KEY);
  localStorage.removeItem(SESSION_LOCAL_KEY);

  if (rememberMe) {
    localStorage.setItem(SESSION_LOCAL_KEY, JSON.stringify(session));
  } else {
    sessionStorage.setItem(SESSION_TAB_KEY, JSON.stringify(session));
  }

  return { ok: true, session };
}

export function logoutAdminLocal(): void {
  try {
    sessionStorage.removeItem(SESSION_TAB_KEY);
    localStorage.removeItem(SESSION_LOCAL_KEY);
  } catch {
    // ignore
  }
}
