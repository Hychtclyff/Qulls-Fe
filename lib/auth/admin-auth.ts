export const ADMIN_TOKEN_KEY = 'access_token';

export type SupportedLocale = 'en' | 'id';

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getLocaleFromPath(pathname?: string): SupportedLocale {
  const target =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '');
  const match = /^\/(en|id)(?:\/|$)/.exec(target);
  if (match && (match[1] === 'en' || match[1] === 'id')) {
    return match[1];
  }
  return 'en';
}

export function getAdminLoginPath(pathname?: string): string {
  const locale = getLocaleFromPath(pathname);
  return `/${locale}/admin/login`;
}

export function getAdminDashboardPath(pathname?: string): string {
  const locale = getLocaleFromPath(pathname);
  return `/${locale}/admin`;
}

export function isAdminLoginPath(pathname?: string): boolean {
  const target =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '');
  return /^\/(?:(?:en|id)\/)?admin\/login(?:\/|$)/.test(target);
}

export function redirectToAdminLogin(pathname?: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  const currentPath = pathname ?? window.location.pathname;
  if (isAdminLoginPath(currentPath)) {
    return;
  }
  window.location.href = getAdminLoginPath(currentPath);
}
