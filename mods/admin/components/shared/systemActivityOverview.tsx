'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Monitor,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { errorLogsApi } from '../../services/errorLogs.service';
import { visitorLogsApi } from '../../services/visitorLogs.service';
import type { AdminTab } from '../ui/sidebar';

interface SystemActivityOverviewProps {
  onNavigate?: (tab: AdminTab) => void;
}

function formatNum(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

export const SystemActivityOverview = ({
  onNavigate,
}: SystemActivityOverviewProps) => {
  const { data: visitorData, isLoading: isVisitorLoading } = useQuery({
    queryKey: ['admin-visitor-logs', 'overview'],
    queryFn: () => visitorLogsApi.list({ limit: 100 }),
  });

  const { data: errorData, isLoading: isErrorLoading } = useQuery({
    queryKey: ['admin-error-logs', 'overview'],
    queryFn: () => errorLogsApi.list({ limit: 50 }),
  });

  const visitorSummary = visitorData?.summary ?? {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    desktopCount: 0,
    mobileCount: 0,
    topPaths: [],
  };

  const errorSummary = errorData?.summary ?? {
    total: 0,
    unresolved: 0,
    backend: 0,
    frontend: 0,
    integration: 0,
  };

  const recentUnresolvedErrors = useMemo(
    () => (errorData?.items ?? []).filter((e) => !e.resolved).slice(0, 3),
    [errorData],
  );

  const deviceTotal = Math.max(
    1,
    visitorSummary.desktopCount + visitorSummary.mobileCount,
  );
  const desktopPct = Math.round(
    (visitorSummary.desktopCount / deviceTotal) * 100,
  );
  const mobilePct = 100 - desktopPct;

  const topPathPeak = Math.max(
    1,
    ...visitorSummary.topPaths.map((p) => p.count),
  );

  const errorSourceTotal = Math.max(
    1,
    errorSummary.backend + errorSummary.frontend + errorSummary.integration,
  );

  if (isVisitorLoading || isErrorLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Visitor & Access Analytics */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Activity size={16} className="text-indigo-600" />
                Log Akses &amp; Pengunjung Portfolio
              </h4>
              <p className="text-[11px] text-slate-500">
                Ringkasan trafik publik &amp; proporsi perangkat
              </p>
            </div>
            {onNavigate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('visitor-logs')}
                className="h-7 gap-1 text-xs text-indigo-600"
              >
                Detail
                <ArrowRight size={12} />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Total</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                {formatNum(visitorSummary.totalVisits)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Unik (IP)</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-indigo-600">
                {formatNum(visitorSummary.uniqueVisitors)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Hari Ini</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-emerald-600">
                {formatNum(visitorSummary.todayVisits)}
              </p>
            </div>
          </div>

          {/* Device Split Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Monitor size={12} className="text-indigo-600" />
                Desktop {desktopPct}% ({visitorSummary.desktopCount})
              </span>
              <span className="inline-flex items-center gap-1">
                <Smartphone size={12} className="text-cyan-600" />
                Mobile {mobilePct}% ({visitorSummary.mobileCount})
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                style={{ width: `${desktopPct}%` }}
                className="bg-indigo-500 transition-all"
              />
              <div
                style={{ width: `${mobilePct}%` }}
                className="bg-cyan-500 transition-all"
              />
            </div>
          </div>

          {/* Top Paths Bar Chart */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-600">
              Halaman Populer
            </p>
            {visitorSummary.topPaths.length === 0 ? (
              <p className="text-xs text-slate-400">Belum ada kunjungan tercatat.</p>
            ) : (
              visitorSummary.topPaths.slice(0, 4).map((tp) => {
                const pct = Math.round((tp.count / topPathPeak) * 100);
                return (
                  <div key={tp.path} className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="truncate text-slate-700">{tp.path}</span>
                      <span className="font-semibold text-slate-900">
                        {tp.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-indigo-500"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* System Error Log Analytics */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldAlert size={16} className="text-rose-600" />
                Kesehatan Sistem &amp; Log Error
              </h4>
              <p className="text-[11px] text-slate-500">
                Pemantauan error Backend, Frontend, dan Integrasi
              </p>
            </div>
            {onNavigate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('error-logs')}
                className="h-7 gap-1 text-xs text-rose-600"
              >
                Detail
                <ArrowRight size={12} />
              </Button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Total Log</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                {formatNum(errorSummary.total)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Aktif</p>
              <p
                className={`mt-0.5 font-mono text-lg font-bold ${
                  errorSummary.unresolved > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {formatNum(errorSummary.unresolved)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-medium text-slate-500">Status</p>
              <Badge
                className={
                  errorSummary.unresolved > 0
                    ? 'mt-1 bg-rose-100 text-rose-800 hover:bg-rose-100'
                    : 'mt-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                }
              >
                {errorSummary.unresolved > 0 ? 'Perlu Cek' : 'Sehat'}
              </Badge>
            </div>
          </div>

          {/* Error Source Distribution */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-600">
              Distribusi Sumber Error
            </p>
            {[
              { label: 'Backend API', count: errorSummary.backend, color: 'bg-indigo-500' },
              { label: 'Frontend', count: errorSummary.frontend, color: 'bg-cyan-500' },
              { label: 'Integrasi & Sync', count: errorSummary.integration, color: 'bg-amber-500' },
            ].map((src) => {
              const pct =
                errorSummary.total > 0
                  ? Math.round((src.count / errorSourceTotal) * 100)
                  : 0;
              return (
                <div key={src.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-600">{src.label}</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {src.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full ${src.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Unresolved */}
          <div className="space-y-1.5">
            {recentUnresolvedErrors.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-2.5 text-xs text-emerald-700">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>Tidak ada error aktif yang belum ditangani.</span>
              </div>
            ) : (
              recentUnresolvedErrors.map((err) => (
                <div
                  key={err.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-rose-200/70 bg-rose-50/40 px-3 py-2 text-[11px]"
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-slate-800">
                    <AlertTriangle size={12} className="shrink-0 text-rose-500" />
                    <span className="truncate">{err.message}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    {err.source}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
