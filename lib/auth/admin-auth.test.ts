import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ADMIN_TOKEN_KEY,
  clearAdminToken,
  getAdminDashboardPath,
  getAdminLoginPath,
  getAdminToken,
  getLocaleFromPath,
  isAdminLoginPath,
  redirectToAdminLogin,
  setAdminToken,
} from '@/lib/auth/admin-auth';

describe('admin-auth helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('handles SSR when window is undefined without throwing', () => {
    vi.stubGlobal('window', undefined);

    expect(getAdminToken()).toBeNull();
    expect(() => setAdminToken('jwt-token')).not.toThrow();
    expect(() => clearAdminToken()).not.toThrow();
    expect(() => redirectToAdminLogin('/id/admin')).not.toThrow();
    expect(getLocaleFromPath('/id/admin')).toBe('id');
    expect(getLocaleFromPath()).toBe('en');
  });

  it('stores, reads, and clears token in localStorage on client', () => {
    expect(getAdminToken()).toBeNull();

    setAdminToken('secret-jwt');
    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBe('secret-jwt');
    expect(getAdminToken()).toBe('secret-jwt');

    clearAdminToken();
    expect(getAdminToken()).toBeNull();
  });

  it('computes locale-aware admin paths and detects login path', () => {
    expect(getLocaleFromPath('/id/admin')).toBe('id');
    expect(getLocaleFromPath('/en/admin/login')).toBe('en');
    expect(getLocaleFromPath('/unknown/admin')).toBe('en');

    expect(getAdminLoginPath('/id/admin')).toBe('/id/admin/login');
    expect(getAdminLoginPath('/en/admin')).toBe('/en/admin/login');
    expect(getAdminDashboardPath('/id/admin/login')).toBe('/id/admin');

    expect(isAdminLoginPath('/en/admin/login')).toBe(true);
    expect(isAdminLoginPath('/id/admin/login')).toBe(true);
    expect(isAdminLoginPath('/en/admin')).toBe(false);
  });
});
