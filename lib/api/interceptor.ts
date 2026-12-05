import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiErrorResponse, ApiValidationError } from '@/common/types/api';
import {
  clearAdminToken,
  getAdminToken,
  redirectToAdminLogin,
} from '@/lib/auth/admin-auth';
import { apiClient } from './client';

export class ApiClientError extends Error {
  public readonly status?: number;
  public readonly errors?: ApiValidationError[];
  public readonly data?: ApiErrorResponse;

  constructor(
    message: string,
    options?: {
      status?: number;
      errors?: ApiValidationError[];
      data?: ApiErrorResponse;
    },
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = options?.status;
    this.errors = options?.errors;
    this.data = options?.data;
  }
}

interface HttpErrorLike {
  message?: string;
  config?: { url?: string };
  response?: {
    status?: number;
    data?: Partial<ApiErrorResponse>;
  };
}

function isHttpErrorLike(error: unknown): error is AxiosError<ApiErrorResponse> | HttpErrorLike {
  if (axios.isAxiosError(error)) {
    return true;
  }
  return (
    typeof error === 'object' &&
    error !== null &&
    ('response' in error || 'config' in error)
  );
}

export function requestAuthInterceptor(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

function reportClientApiError(payload: {
  statusCode?: number;
  path: string;
  message: string;
  context?: string;
}) {
  if (typeof window === 'undefined' || process.env.NODE_ENV === 'test') {
    return;
  }
  if (payload.path.includes('/error-logs')) {
    return;
  }
  const baseUrl = apiClient.defaults.baseURL || '';
  if (!baseUrl) return;
  void fetch(`${baseUrl}/error-logs/client`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'frontend',
      level: payload.statusCode && payload.statusCode >= 500 ? 'critical' : 'error',
      statusCode: payload.statusCode ?? null,
      path: payload.path.slice(0, 500),
      message: payload.message.slice(0, 2000),
      context: payload.context?.slice(0, 4000) ?? null,
    }),
  }).catch(() => undefined);
}

export function responseErrorInterceptor(error: unknown): Promise<never> {
  if (error instanceof ApiClientError) {
    return Promise.reject(error);
  }

  if (isHttpErrorLike(error)) {
    const status = error.response?.status;
    const data = error.response?.data;
    const requestUrl = error.config?.url ?? '';

    if (status === 401 && !requestUrl.includes('/auth/login')) {
      clearAdminToken();
      redirectToAdminLogin();
    }

    const message =
      (typeof data?.message === 'string' && data.message) ||
      (typeof error.message === 'string' && error.message) ||
      'Something went wrong';

    const normalizedData: ApiErrorResponse | undefined =
      data && typeof data.message === 'string'
        ? {
            success: false,
            message: data.message,
            errors: Array.isArray(data.errors) ? data.errors : undefined,
          }
        : undefined;

    if (!status || status >= 500 || status === 0) {
      reportClientApiError({
        statusCode: status,
        path: requestUrl || window.location.pathname,
        message,
        context: normalizedData?.errors ? JSON.stringify(normalizedData.errors) : undefined,
      });
    }

    return Promise.reject(
      new ApiClientError(message, {
        status,
        errors: normalizedData?.errors ?? (Array.isArray(data?.errors) ? data.errors : undefined),
        data: normalizedData,
      }),
    );
  }

  if (error instanceof Error) {
    return Promise.reject(new ApiClientError(error.message || 'Something went wrong'));
  }

  return Promise.reject(new ApiClientError('Something went wrong'));
}

apiClient.interceptors.request.use(requestAuthInterceptor, (error) => Promise.reject(error));

apiClient.interceptors.response.use((response) => response, responseErrorInterceptor);
