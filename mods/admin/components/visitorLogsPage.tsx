'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import { handleApiError } from '@/common/utils/error-handler';
import {
  visitorLogsApi,
  type VisitorLogDTO,
} from '../services/visitorLogs.service';

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

function DeviceIcon({ device }: { device: string }) {
  if (device === 'mobile') return <Smartphone size={13} className="text-cyan-600" />;
  if (device === 'tablet') return <Tablet size={13} className="text-indigo-600" />;
  return <Monitor size={13} className="text-slate-600" />;
}

export const VisitorLogsPage = () => {
  const queryClient = useQueryClient();
  const [deviceFilter, setDeviceFilter] = useState<string>('all');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-visitor-logs', deviceFilter],
    queryFn: () =>
      visitorLogsApi.list({
        device: deviceFilter === 'all' ? undefined : deviceFilter,
        limit: 150,
      }),
  });

  const clearMutation = useMutation({
    mutationFn: () => visitorLogsApi.clear(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-visitor-logs'] });
      toast.success(`${res.deletedCount} log pengunjung dihapus`);
    },
    onError: (err) => handleApiError(err, 'Gagal menghapus log pengunjung'),
  });

  const summary = data?.summary ?? {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    desktopCount: 0,
    mobileCount: 0,
    topPaths: [],
  };
  const items: VisitorLogDTO[] = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Activity size={20} className="text-indigo-600" />
            Log Akses &amp; Pengunjung Web Portfolio
          </h1>
          <p className="text-sm text-slate-500">
            Pantau kunjungan halaman publik portfolio, IP, perangkat, browser, OS, dan sumber referrer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              size={14}
              className={`mr-1.5 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => clearMutation.mutate()}
            disabled={clearMutation.isPending || summary.totalVisits === 0}
          >
            <Trash2 size={14} className="mr-1.5" />
            Bersihkan Log
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Kunjungan</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {summary.totalVisits}
          </p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 shadow-xs">
          <p className="flex items-center gap-1 text-xs font-medium text-indigo-700">
            <Users size={12} />
            Pengunjung Unik (IP)
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            {summary.uniqueVisitors}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
          <p className="text-xs font-medium text-emerald-700">Kunjungan Hari Ini</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {summary.todayVisits}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Desktop / Mobile</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">
            {summary.desktopCount}{' '}
            <span className="text-sm font-normal text-slate-400">/</span>{' '}
            {summary.mobileCount}
          </p>
        </div>
      </div>

      {/* Top Paths & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">
            Halaman Populer:
          </span>
          {summary.topPaths.length === 0 ? (
            <span className="text-xs text-slate-400">Belum ada data</span>
          ) : (
            summary.topPaths.map((tp) => (
              <Badge
                key={tp.path}
                className="bg-slate-100 font-mono text-[11px] text-slate-700 hover:bg-slate-100"
              >
                {tp.path} ({tp.count})
              </Badge>
            ))
          )}
        </div>

        <div className="w-44">
          <Select value={deviceFilter} onValueChange={setDeviceFilter}>
            <SelectTrigger className="h-9 border-slate-200 bg-white text-xs">
              <SelectValue placeholder="Semua Perangkat" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Perangkat</SelectItem>
              <SelectItem value="desktop">Desktop</SelectItem>
              <SelectItem value="mobile">Mobile</SelectItem>
              <SelectItem value="tablet">Tablet</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Visitor Logs Table */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Globe size={32} className="mb-2 text-slate-400" />
          <p className="text-sm font-semibold text-slate-800">
            Belum ada log akses pengunjung tercatat
          </p>
          <p className="text-xs text-slate-500">
            Kunjungan ke halaman web portfolio akan otomatis tercatat di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Path</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3">Perangkat</th>
                  <th className="px-4 py-3">Browser / OS</th>
                  <th className="px-4 py-3">Referrer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-700">
                      {item.path}
                      {item.locale ? (
                        <span className="ml-1.5 rounded bg-slate-100 px-1 py-0.5 text-[10px] font-normal text-slate-600">
                          {item.locale}
                        </span>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                      {item.ipAddress || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 capitalize text-slate-700">
                        <DeviceIcon device={item.device} />
                        {item.device}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {item.browser || '-'} / {item.os || '-'}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-500">
                      {item.referrer || 'Direct'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
