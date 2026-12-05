import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { ApiErrorResponse } from '@/common/types/api';
import { handleApiError } from '@/common/utils/error-handler';
import { ApiClientError } from '@/lib/api/interceptor';

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe('handleApiError', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('formats ApiClientError with validation errors into toast.error', () => {
    const err = new ApiClientError('Validation failed', {
      status: 400,
      errors: [
        { field: 'email', message: 'Invalid email' },
        { field: 'fullName', message: 'Required' },
      ],
    });

    handleApiError(err, 'Update Failed');

    expect(toast.error).toHaveBeenCalledWith(
      'Update Failed',
      expect.objectContaining({
        description: 'Validation failed — email: Invalid email, fullName: Required',
      }),
    );
  });

  it('handles AxiosError<ApiErrorResponse>', () => {
    const axiosErr = new AxiosError<ApiErrorResponse>('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 404,
      statusText: 'Not Found',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data: {
        success: false,
        message: 'Profile not found',
      },
    });

    handleApiError(axiosErr);

    expect(toast.error).toHaveBeenCalledWith(
      'Protocol Error',
      expect.objectContaining({
        description: 'Profile not found',
      }),
    );
  });

  it('handles standard Error instances and unknown values', () => {
    handleApiError(new Error('Network down'), 'Connection Error');
    expect(toast.error).toHaveBeenCalledWith(
      'Connection Error',
      expect.objectContaining({
        description: 'Network down',
      }),
    );

    handleApiError('unexpected-string');
    expect(toast.error).toHaveBeenCalledWith(
      'Protocol Error',
      expect.objectContaining({
        description: 'Internal Server Error',
      }),
    );
  });
});
