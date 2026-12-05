import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_TOKEN_KEY } from '@/lib/auth/admin-auth';
import { AdminGuard } from './adminGuard';
import { authService } from '../services/auth.service';

const replaceMock = vi.fn();
let mockPathname = '/en/admin';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => mockPathname,
}));

vi.mock('../services/auth.service', () => ({
  authService: {
    verifySession: vi.fn(),
  },
}));

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('AdminGuard', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockPathname = '/en/admin';
  });

  it('redirects to login without flashing protected children when token is missing', async () => {
    renderWithQuery(
      <AdminGuard>
        <div>Secret Admin Dashboard</div>
      </AdminGuard>,
    );

    expect(screen.queryByText('Secret Admin Dashboard')).toBeNull();
    expect(screen.getByTestId('admin-guard-loading')).toBeTruthy();

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/en/admin/login');
    });
    expect(authService.verifySession).not.toHaveBeenCalled();
  });

  it('renders protected children after verifying token with authService.verifySession', async () => {
    localStorage.setItem(ADMIN_TOKEN_KEY, 'valid-jwt');
    vi.mocked(authService.verifySession).mockResolvedValueOnce({
      username: 'admin',
      role: 'admin',
    });

    renderWithQuery(
      <AdminGuard>
        <div>Secret Admin Dashboard</div>
      </AdminGuard>,
    );

    expect(screen.getByTestId('admin-guard-loading')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('Secret Admin Dashboard')).toBeTruthy();
    });
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('clears token and redirects to locale login when session verification fails', async () => {
    mockPathname = '/id/admin';
    localStorage.setItem(ADMIN_TOKEN_KEY, 'invalid-jwt');
    vi.mocked(authService.verifySession).mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithQuery(
      <AdminGuard>
        <div>Secret Admin Dashboard</div>
      </AdminGuard>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/id/admin/login');
    });
    expect(localStorage.getItem(ADMIN_TOKEN_KEY)).toBeNull();
    expect(screen.queryByText('Secret Admin Dashboard')).toBeNull();
  });
});
