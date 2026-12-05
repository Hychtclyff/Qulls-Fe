'use client';

import { Button } from '@/common/components/public/ui/button';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fcfcfc] px-6 text-center text-slate-800">
      <h2 className="text-xl font-bold">Terjadi Kesalahan</h2>
      <p className="max-w-md text-sm text-slate-500">
        {error.message || 'Gagal memuat halaman. Silakan coba lagi.'}
      </p>
      <Button onClick={reset} variant="outline" className="rounded-full">
        Coba Lagi
      </Button>
    </div>
  );
}
