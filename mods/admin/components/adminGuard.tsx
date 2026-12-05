'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import {
  clearAdminToken,
  getAdminLoginPath,
  getAdminToken,
} from '@/lib/auth/admin-auth';
import { authService } from '../services/auth.service';

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const isClient = useIsClient();
  const router = useRouter();
  const pathname = usePathname();
  const loginPath = getAdminLoginPath(pathname);

  const token = isClient ? getAdminToken() : null;

  const sessionQuery = useQuery({
    queryKey: ['admin-auth', 'me', token],
    queryFn: authService.verifySession,
    enabled: isClient && Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (!isClient) {
      return;
    }

    if (!token) {
      router.replace(loginPath);
      return;
    }

    if (sessionQuery.isError) {
      clearAdminToken();
      router.replace(loginPath);
    }
  }, [isClient, token, sessionQuery.isError, loginPath, router]);

  if (!isClient || !token || sessionQuery.isLoading || sessionQuery.isError || !sessionQuery.data) {
    return (
      <div
        data-testid="admin-guard-loading"
        className="flex min-h-screen w-full items-center justify-center bg-stone-50 text-stone-700"
      >
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-stone-600" />
          <p className="text-sm font-medium text-stone-600">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
