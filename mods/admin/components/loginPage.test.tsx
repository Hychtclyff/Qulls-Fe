import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { ADMIN_TOKEN_KEY } from '@/lib/auth/admin-auth';
import { ApiClientError } from '@/lib/api/interceptor';
import { LoginPage } from './loginPage';
import { authService } from '../services/auth.service';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => '/en/admin/login',
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    login: vi.fn(),
  },
}));

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('submits credentials, stores token, and redirects to admin dashboard', async () => {
    vi.mocked(authService.login).mockResolvedValueOnce({
      token: 'jwt-admin-token',
      user: { username: 'admin', role: 'admin' },
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('admin'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'supersecret' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        username: 'admin',
        password: 'supersecret',
      });
    });

    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBe('jwt-admin-token');
    expect(toast.success).toHaveBeenCalled();
    expect(replaceMock).toHaveBeenCalledWith('/en/admin');
  });

  it('displays error toast via handleApiError when login fails', async () => {
    vi.mocked(authService.login).mockRejectedValueOnce(
      new ApiClientError('Invalid username or password', { status: 401 }),
    );

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('admin'), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Login Failed',
        expect.objectContaining({
          description: 'Invalid username or password',
        }),
      );
    });

    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
    expect(replaceMock).not.toHaveBeenCalled();
  });
});
