'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
  Trash2,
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
import { errorLogsApi, type ErrorLogDTO } from '../services/errorLogs.service';

const LEVEL_STYLES: Record<string, string> = {
  critical: 'bg-rose-100 text-rose-800 hover:bg-rose-100',
  error: 'bg-red-100 text-red-700 hover:bg-red-100',
  warn: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
};

const SOURCE_STYLES: Record<string, string> = {
  backend: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
  frontend: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
  integration: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
  'email-sync': 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
  upload: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

export const ErrorLogsPage = () => {
  const queryClient = useQueryClient();
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-error-logs', sourceFilter, levelFilter, statusFilter],
    queryFn: () =>
      errorLogsApi.list({
        source: sourceFilter === 'all' ? undefined : sourceFilter,
        level: levelFilter === 'all' ? undefined : levelFilter,
        resolved: statusFilter === 'all' ? undefined : statusFilter,
        limit: 120,
      }),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, resolved }: { id: number; resolved: boolean }) =>
      errorLogsApi.setResolved(id, resolved),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-error-logs'] });
      toast.success('Status error log diperbarui');
    },
    onError: (err) => handleApiError(err, 'Gagal memperbarui status log'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => errorLogsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-error-logs'] });
      toast.success('Error log dihapus');
    },
    onError: (err) => handleApiError(err, 'Gagal menghapus error log'),
  });

  const clearMutation = useMutation({
    mutationFn: (onlyResolved: boolean) => errorLogsApi.clear(onlyResolved),
    onSuccess: (res, onlyResolved) => {
      queryClient.invalidateQueries({ queryKey: ['admin-error-logs'] });
      toast.success(
        `${res.deletedCount} log ${onlyResolved ? 'yang sudah selesai ' : ''}dihapus`,
      );
    },
    onError: (err) => handleApiError(err, 'Gagal membersihkan error log'),
  });

  const summary = data?.summary ?? {
    total: 0,
    unresolved: 0,
    backend: 0,
    frontend: 0,
    integration: 0,
  };
  const items: ErrorLogDTO[] = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <ShieldAlert size={20} className="text-rose-600" />
            Log Error Sistem
          </h1>
          <p className="text-sm text-slate-500">
            Semua error backend API, validasi, integrasi (Odoo / Gemini / IMAP), dan error runtime frontend tercatat otomatis di sini.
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
            variant="outline"
            size="sm"
            onClick={() => clearMutation.mutate(true)}
            disabled={clearMutation.isPending}
          >
            Bersihkan Resolved
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => clearMutation.mutate(false)}
            disabled={clearMutation.isPending || summary.total === 0}
          >
            <Trash2 size={14} className="mr-1.5" />
            Hapus Semua
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Tercatat</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <p className="text-xs font-medium text-rose-700">Belum Ditangani</p>
          <p className="mt-1 text-2xl font-bold text-rose-700">{summary.unresolved}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Backend & API</p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">{summary.backend}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Frontend & Integrasi</p>
          <p className="mt-1 text-2xl font-bold text-cyan-700">
            {summary.frontend + summary.integration}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="w-44">
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="h-9 border-slate-200 bg-white text-xs">
              <SelectValue placeholder="Semua Sumber" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Sumber</SelectItem>
              <SelectItem value="backend">Backend API</SelectItem>
              <SelectItem value="integration">Integrasi (Odoo/Gemini)</SelectItem>
              <SelectItem value="frontend">Frontend</SelectItem>
              <SelectItem value="email-sync">Email Sync</SelectItem>
              <SelectItem value="upload">Upload</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-40">
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="h-9 border-slate-200 bg-white text-xs">
              <SelectValue placeholder="Semua Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Level</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="warn">Warning</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-44">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 border-slate-200 bg-white text-xs">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="false">Belum Selesai</SelectItem>
              <SelectItem value="true">Sudah Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Log List */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <CheckCircle2 size={32} className="mb-2 text-emerald-500" />
          <p className="text-sm font-semibold text-slate-800">
            Tidak ada error log yang cocok dengan filter
          </p>
          <p className="text-xs text-slate-500">
            Setiap error yang terjadi di sistem akan otomatis tercatat di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-white p-4 shadow-xs transition-colors ${
                  item.resolved ? 'border-slate-200 opacity-75' : 'border-rose-200'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={
                          LEVEL_STYLES[item.level] ??
                          'bg-slate-100 text-slate-700'
                        }
                      >
                        {item.level === 'critical' ? (
                          <ServerCrash size={11} className="mr-1" />
                        ) : (
                          <AlertTriangle size={11} className="mr-1" />
                        )}
                        {item.level.toUpperCase()}
                      </Badge>

                      <Badge
                        className={
                          SOURCE_STYLES[item.source] ??
                          'bg-slate-100 text-slate-700'
                        }
                      >
                        {item.source}
                      </Badge>

                      {item.statusCode && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                          HTTP {item.statusCode}
                        </span>
                      )}

                      {(item.method || item.path) && (
                        <span className="truncate font-mono text-[11px] text-slate-500">
                          {item.method ? `${item.method} ` : ''}
                          {item.path}
                        </span>
                      )}

                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-slate-900 break-words">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {(item.stack || item.context) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        className="h-8 px-2 text-xs text-slate-600"
                      >
                        {isExpanded ? (
                          <>
                            Tutup <ChevronUp size={14} className="ml-1" />
                          </>
                        ) : (
                          <>
                            Detail <ChevronDown size={14} className="ml-1" />
                          </>
                        )}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant={item.resolved ? 'outline' : 'secondary'}
                      size="sm"
                      onClick={() =>
                        resolveMutation.mutate({
                          id: item.id,
                          resolved: !item.resolved,
                        })
                      }
                      className="h-8 text-xs"
                    >
                      <CheckCircle2 size={13} className="mr-1" />
                      {item.resolved ? 'Buka Lagi' : 'Tandai Selesai'}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(item.id)}
                      className="h-8 px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>

                {isExpanded && (item.context || item.stack) && (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    {item.context && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Context / Validation Details
                        </p>
                        <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-amber-300">
                          {item.context}
                        </pre>
                      </div>
                    )}
                    {item.stack && (
                      <div>
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          Stack Trace
                        </p>
                        <pre className="max-h-56 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-200">
                          {item.stack}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
