import { AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  requestAuthInterceptor,
  responseErrorInterceptor,
} from '@/lib/api/interceptor';
import { ADMIN_TOKEN_KEY } from '@/lib/auth/admin-auth';

describe('API interceptors', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not throw during SSR when window is undefined', () => {
    vi.stubGlobal('window', undefined);

    const config: InternalAxiosRequestConfig = {
      headers: new AxiosHeaders(),
    };

    const result = requestAuthInterceptor(config);
    expect(result.headers.Authorization).toBeUndefined();
  });

  it('attaches Bearer token from localStorage when present', () => {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'test-jwt-123');

    const config: InternalAxiosRequestConfig = {
      headers: new AxiosHeaders(),
    };

    const result = requestAuthInterceptor(config);
    expect(result.headers.Authorization).toBe('Bearer test-jwt-123');
  });

  it('clears token and redirects to locale-aware login on 401 for non-login requests', async () => {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'expired-jwt');
    const locationMock = { pathname: '/id/admin', href: '/id/admin' };
    vi.stubGlobal('location', locationMock);

    await expect(
      responseErrorInterceptor({
        response: {
          status: 401,
          data: { success: false, message: 'Unauthorized' },
        },
        config: { url: '/profile' },
      }),
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      message: 'Unauthorized',
      status: 401,
    });

    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
    expect(locationMock.href).toBe('/id/admin/login');
  });

  it('does not redirect or clear token on 401 from /auth/login', async () => {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'existing-jwt');
    const locationMock = { pathname: '/en/admin/login', href: '/en/admin/login' };
    vi.stubGlobal('location', locationMock);

    await expect(
      responseErrorInterceptor({
        response: {
          status: 401,
          data: { success: false, message: 'Invalid username or password' },
        },
        config: { url: '/auth/login' },
      }),
    ).rejects.toMatchObject({
      message: 'Invalid username or password',
      status: 401,
    });

    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBe('existing-jwt');
    expect(locationMock.href).toBe('/en/admin/login');
  });

  it('avoids redirect loop when already on /admin/login', async () => {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'stale-jwt');
    const locationMock = { pathname: '/en/admin/login', href: '/en/admin/login' };
    vi.stubGlobal('location', locationMock);

    await expect(
      responseErrorInterceptor({
        response: {
          status: 401,
          data: { success: false, message: 'Unauthorized' },
        },
        config: { url: '/auth/me' },
      }),
    ).rejects.toBeInstanceOf(ApiClientError);

    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
    expect(locationMock.href).toBe('/en/admin/login');
  });

  it('normalizes validation error response into ApiClientError', async () => {
    let caught: unknown;
    try {
      await responseErrorInterceptor({
        response: {
          status: 400,
          data: {
            success: false,
            message: 'Validation failed',
            errors: [{ field: 'email', message: 'Invalid email' }],
          },
        },
        config: { url: '/profile/1' },
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(ApiClientError);
    const apiErr = caught as ApiClientError;
    expect(apiErr.status).toBe(400);
    expect(apiErr.message).toBe('Validation failed');
    expect(apiErr.errors).toEqual([{ field: 'email', message: 'Invalid email' }]);
    expect(apiErr.data).toEqual({
      success: false,
      message: 'Validation failed',
      errors: [{ field: 'email', message: 'Invalid email' }],
    });
  });
});
