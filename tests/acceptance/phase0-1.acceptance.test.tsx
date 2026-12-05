import React from 'react';
import { AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';

import { handleApiError } from '@/common/utils/error-handler';
import { API_ENDPOINT, apiClient } from '@/lib/api';
import {
  ApiClientError,
  requestAuthInterceptor,
  responseErrorInterceptor,
} from '@/lib/api/interceptor';
import { createApiService } from '@/lib/api-factory';
import { ADMIN_TOKEN_KEY } from '@/lib/auth/admin-auth';
import { AdminGuard } from '@/mods/admin/components/adminGuard';
import { LoginPage } from '@/mods/admin/components/loginPage';
import { authService } from '@/mods/admin/services/auth.service';

const replaceMock = vi.fn();
let mockPathname = '/en/admin';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => mockPathname,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/mods/admin/services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    verifySession: vi.fn(),
  },
}));

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('Phase 0 & Phase 1 Frontend Acceptance Tests', () => {
  const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockPathname = '/en/admin';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalApiUrl === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
    }
  });

  describe('1. createApiService.getDetail(id)', () => {
    it('requests ${endpoint}/${id} and unwraps response.data.data', async () => {
      interface ProjectDetail {
        id: number;
        titleEn: string;
      }

      const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Project fetched',
          data: { id: 17, titleEn: 'Qulls Portfolio' },
        },
      });

      const projectsApi = createApiService<ProjectDetail, { titleEn: string }>(
        API_ENDPOINT.PROJECTS,
      );
      const detail = await projectsApi.getDetail(17);

      expect(getSpy).toHaveBeenCalledWith('/projects/17');
      expect(detail).toEqual({ id: 17, titleEn: 'Qulls Portfolio' });

      getSpy.mockRestore();
    });
  });

  describe('2. apiClient NEXT_PUBLIC_API_URL Configuration', () => {
    it('uses process.env.NEXT_PUBLIC_API_URL when configured', async () => {
      vi.resetModules();
      process.env.NEXT_PUBLIC_API_URL = 'https://api.qulls.id/api/v1';

      const clientModule = await import('@/lib/api/client');
      expect(clientModule.baseURL).toBe('https://api.qulls.id/api/v1');
      expect(clientModule.apiClient.defaults.baseURL).toBe('https://api.qulls.id/api/v1');
    });
  });

  describe('3. interceptor.ts SSR Safety, Token Attachment, 401 Redirect & Error Normalization', () => {
    it('is SSR-safe when typeof window === "undefined"', async () => {
      vi.stubGlobal('window', undefined);

      const reqConfig: InternalAxiosRequestConfig = {
        headers: new AxiosHeaders(),
      };
      const modifiedConfig = requestAuthInterceptor(reqConfig);
      expect(modifiedConfig.headers.Authorization).toBeUndefined();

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
        status: 401,
        message: 'Unauthorized',
      });
    });

    it('attaches Bearer token when present in localStorage', () => {
      localStorage.setItem(ADMIN_TOKEN_KEY, 'acceptance-jwt-token');

      const config: InternalAxiosRequestConfig = {
        headers: new AxiosHeaders(),
      };
      const result = requestAuthInterceptor(config);

      expect(result.headers.Authorization).toBe('Bearer acceptance-jwt-token');
    });

    it('clears token and redirects to /${locale}/admin/login on 401 for non-login endpoints', async () => {
      localStorage.setItem(ADMIN_TOKEN_KEY, 'expired-token');
      const locationMock = { pathname: '/id/admin', href: '/id/admin' };
      vi.stubGlobal('location', locationMock);

      await expect(
        responseErrorInterceptor({
          response: {
            status: 401,
            data: { success: false, message: 'Unauthorized' },
          },
          config: { url: '/projects' },
        }),
      ).rejects.toBeInstanceOf(ApiClientError);

      expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
      expect(locationMock.href).toBe('/id/admin/login');
    });

    it('does not redirect or clear token on 401 from /auth/login', async () => {
      localStorage.setItem(ADMIN_TOKEN_KEY, 'existing-token');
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
        status: 401,
        message: 'Invalid username or password',
      });

      expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBe('existing-token');
      expect(locationMock.href).toBe('/en/admin/login');
    });

    it('normalizes backend { success: false, message, errors? } into ApiClientError', async () => {
      let caught: unknown;
      try {
        await responseErrorInterceptor({
          response: {
            status: 400,
            data: {
              success: false,
              message: 'Validation failed',
              errors: [
                { field: 'email', message: 'Invalid email' },
                { field: 'fullName', message: 'Required' },
              ],
            },
          },
          config: { url: '/profile/1' },
        });
      } catch (err) {
        caught = err;
      }

      expect(caught).toBeInstanceOf(ApiClientError);
      const apiError = caught as ApiClientError;
      expect(apiError.status).toBe(400);
      expect(apiError.message).toBe('Validation failed');
      expect(apiError.errors).toEqual([
        { field: 'email', message: 'Invalid email' },
        { field: 'fullName', message: 'Required' },
      ]);
      expect(apiError.data).toEqual({
        success: false,
        message: 'Validation failed',
        errors: [
          { field: 'email', message: 'Invalid email' },
          { field: 'fullName', message: 'Required' },
        ],
      });
    });
  });

  describe('4. handleApiError Formatting', () => {
    it('formats ApiClientError with validation errors cleanly into toast.error', () => {
      const apiErr = new ApiClientError('Validation failed', {
        status: 400,
        errors: [{ field: 'email', message: 'Invalid email' }],
        data: {
          success: false,
          message: 'Validation failed',
          errors: [{ field: 'email', message: 'Invalid email' }],
        },
      });

      handleApiError(apiErr, 'Save Failed');

      expect(toast.error).toHaveBeenCalledWith(
        'Save Failed',
        expect.objectContaining({
          description: 'Validation failed — email: Invalid email',
        }),
      );
    });

    it('formats ApiClientError without field errors into toast.error', () => {
      const apiErr = new ApiClientError('Profile not found', {
        status: 404,
        data: { success: false, message: 'Profile not found' },
      });

      handleApiError(apiErr);

      expect(toast.error).toHaveBeenCalledWith(
        'Protocol Error',
        expect.objectContaining({
          description: 'Profile not found',
        }),
      );
    });
  });

  describe('5. AdminGuard Route Protection', () => {
    it('blocks unauthenticated users and redirects to /${locale}/admin/login without rendering children', async () => {
      mockPathname = '/id/admin';

      renderWithQueryClient(
        <AdminGuard>
          <div>Protected Admin Workspace</div>
        </AdminGuard>,
      );

      expect(screen.queryByText('Protected Admin Workspace')).toBeNull();

      await waitFor(() => {
        expect(replaceMock).toHaveBeenCalledWith('/id/admin/login');
      });
      expect(authService.verifySession).not.toHaveBeenCalled();
    });

    it('clears invalid token and redirects when /auth/me verification fails', async () => {
      mockPathname = '/en/admin';
      localStorage.setItem(ADMIN_TOKEN_KEY, 'invalid-token');
      vi.mocked(authService.verifySession).mockRejectedValueOnce(
        new ApiClientError('Unauthorized', { status: 401 }),
      );

      renderWithQueryClient(
        <AdminGuard>
          <div>Protected Admin Workspace</div>
        </AdminGuard>,
      );

      await waitFor(() => {
        expect(replaceMock).toHaveBeenCalledWith('/en/admin/login');
      });
      expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
      expect(screen.queryByText('Protected Admin Workspace')).toBeNull();
    });

    it('renders protected children once /auth/me succeeds', async () => {
      mockPathname = '/en/admin';
      localStorage.setItem(ADMIN_TOKEN_KEY, 'valid-admin-jwt');
      vi.mocked(authService.verifySession).mockResolvedValueOnce({
        username: 'admin',
        role: 'admin',
      });

      renderWithQueryClient(
        <AdminGuard>
          <div>Protected Admin Workspace</div>
        </AdminGuard>,
      );

      await waitFor(() => {
        expect(screen.getByText('Protected Admin Workspace')).toBeTruthy();
      });
      expect(replaceMock).not.toHaveBeenCalled();
    });
  });

  describe('6. LoginPage Authentication Submission Flow', () => {
    it('submits credentials, stores token, and navigates to /${locale}/admin', async () => {
      mockPathname = '/id/admin/login';
      vi.mocked(authService.login).mockResolvedValueOnce({
        token: 'fresh-jwt-token',
        user: { username: 'admin', role: 'admin' },
      });

      render(<LoginPage />);

      fireEvent.change(screen.getByPlaceholderText('admin'), {
        target: { value: 'admin' },
      });
      fireEvent.change(screen.getByPlaceholderText('••••••••'), {
        target: { value: 'super-secret-pass' },
      });
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          username: 'admin',
          password: 'super-secret-pass',
        });
      });

      expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBe('fresh-jwt-token');
      expect(toast.success).toHaveBeenCalled();
      expect(replaceMock).toHaveBeenCalledWith('/id/admin');
    });
  });
});
