'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  Globe,
  Play,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
  Upload,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { handleApiError } from '@/common/utils/error-handler';
import {
  systemApi,
  type ImportConfigPayload,
  type MigrationResultDTO,
} from '../services/system.service';

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}j ${m}m`;
  if (m > 0) return `${m}m ${s}d`;
  return `${s}d`;
}

export const SystemConfigPage = () => {
  const [migrationResult, setMigrationResult] =
    useState<MigrationResultDTO | null>(null);
  const [includeSecretsOnExport, setIncludeSecretsOnExport] = useState(true);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const {
    data: healthData,
    isLoading: isHealthLoading,
    isFetching: isHealthFetching,
    refetch: refetchHealth,
  } = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: systemApi.getHealth,
  });

  const {
    data: configData,
    isLoading: isConfigLoading,
    refetch: refetchConfig,
  } = useQuery({
    queryKey: ['admin-system-config'],
    queryFn: systemApi.getConfig,
  });

  const migrateMutation = useMutation({
    mutationFn: systemApi.triggerMigration,
    onSuccess: (res) => {
      setMigrationResult(res);
      if (res.ok) {
        toast.success(`Migrasi DB selesai (${res.durationMs} ms)`);
        void refetchHealth();
      } else {
        toast.error('Migrasi DB selesai dengan error');
      }
    },
    onError: (err) => handleApiError(err, 'Gagal menjalankan migrasi manual'),
  });

  const clearCacheMutation = useMutation({
    mutationFn: systemApi.clearCache,
    onSuccess: () => {
      toast.success('Cache berhasil dibersihkan');
      void refetchHealth();
    },
    onError: (err) => handleApiError(err, 'Gagal membersihkan cache'),
  });

  const runCronMutation = useMutation({
    mutationFn: (id: string) => systemApi.runCronJob(id),
    onSuccess: (res) => {
      toast.success(`${res.name}: ${res.lastMessage}`);
      void refetchHealth();
    },
    onError: (err) => handleApiError(err, 'Gagal menjalankan cron job'),
  });

  const exportConfigMutation = useMutation({
    mutationFn: (includeSecrets: boolean) =>
      systemApi.exportConfig(includeSecrets),
    onSuccess: (data) => {
      const dateStr = new Date().toISOString().slice(0, 10);
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `qulls-config-${dateStr}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(
        `Export ${data.integrations.length} konfigurasi integrasi berhasil`,
      );
    },
    onError: (err) => handleApiError(err, 'Gagal export konfigurasi'),
  });

  const importConfigMutation = useMutation({
    mutationFn: (payload: ImportConfigPayload) =>
      systemApi.importConfig(payload),
    onSuccess: (res) => {
      toast.success(
        `Berhasil import ${res.importedCount} konfigurasi (${res.providers.join(', ')})`,
      );
      void refetchConfig();
      void refetchHealth();
    },
    onError: (err) => handleApiError(err, 'Gagal import konfigurasi'),
  });

  const handleImportFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ImportConfigPayload>;
      if (
        !parsed ||
        !Array.isArray(parsed.integrations) ||
        parsed.integrations.length === 0
      ) {
        toast.error(
          'Format JSON tidak valid: field "integrations" tidak ditemukan atau kosong',
        );
        return;
      }
      importConfigMutation.mutate({
        version: parsed.version,
        integrations: parsed.integrations,
      });
    } catch {
      toast.error('File JSON tidak valid atau gagal dibaca');
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} berhasil disalin ke clipboard`);
    } catch {
      toast.error(`Gagal menyalin ${label}`);
    }
  };

  const health = healthData?.health;
  const rttMs = healthData?.rttMs ?? 0;
  const feApiUrl =
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Server size={20} className="text-indigo-600" />
            System Health, Migration &amp; Admin Config
          </h1>
          <p className="text-sm text-slate-500">
            Pantau kesehatan Frontend, Backend, dan PostgreSQL, jalankan migrasi schema manual, serta salin konfigurasi Admin secara aman.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isHealthFetching}
          onClick={() => {
            void refetchHealth();
            void refetchConfig();
          }}
        >
          <RefreshCw
            size={14}
            className={`mr-1.5 ${isHealthFetching ? 'animate-spin' : ''}`}
          />
          Cek Ulang Status
        </Button>
      </div>

      {/* Health FE / BE / DB */}
      {isHealthLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Frontend Health */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <Globe size={16} className="text-cyan-600" />
                Frontend (Next.js)
              </span>
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                Healthy
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between gap-2">
                <span>API Target</span>
                <span className="truncate font-mono text-[11px] font-semibold text-slate-900">
                  {feApiUrl}
                </span>
              </div>
              <div className="flex justify-between">
                <span>FE ↔ BE Latency</span>
                <span className="font-mono font-semibold text-indigo-600">
                  {rttMs} ms
                </span>
              </div>
              <div className="flex justify-between">
                <span>Network Status</span>
                <span className="font-mono font-semibold text-emerald-600">
                  Online
                </span>
              </div>
            </div>
          </div>

          {/* Backend Health */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <Server size={16} className="text-indigo-600" />
                Backend (Fastify API)
              </span>
              <Badge
                className={
                  health?.backend.status === 'healthy'
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                }
              >
                {health?.backend.status === 'healthy' ? 'Healthy' : 'Degraded'}
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Node / Env</span>
                <span className="font-mono font-semibold text-slate-900">
                  {health?.backend.nodeVersion ?? '-'} ({health?.backend.nodeEnv ?? '-'})
                </span>
              </div>
              <div className="flex justify-between">
                <span>Uptime</span>
                <span className="font-mono font-semibold text-slate-900">
                  {health ? formatUptime(health.backend.uptimeSeconds) : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Memory (RSS / Heap)</span>
                <span className="font-mono font-semibold text-slate-900">
                  {health?.backend.memoryRssMb ?? 0} MB /{' '}
                  {health?.backend.memoryHeapMb ?? 0} MB
                </span>
              </div>
            </div>
          </div>

          {/* Database Health */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <Database size={16} className="text-emerald-600" />
                Database (PostgreSQL)
              </span>
              <Badge
                className={
                  health?.database.status === 'healthy'
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-rose-100 text-rose-800 hover:bg-rose-100'
                }
              >
                {health?.database.status === 'healthy' ? 'Connected' : 'Unhealthy'}
              </Badge>
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Query Latency</span>
                <span className="font-mono font-semibold text-emerald-600">
                  {health?.database.latencyMs ?? 0} ms
                </span>
              </div>
              <div className="flex justify-between">
                <span>Data Counts</span>
                <span className="font-mono text-[11px] font-semibold text-slate-900">
                  {health?.database.counts.projects ?? 0} Proj •{' '}
                  {health?.database.counts.tasks ?? 0} Task •{' '}
                  {health?.database.counts.schedules ?? 0} Sched
                </span>
              </div>
              <div className="flex justify-between">
                <span>Finance / Visitor / Error</span>
                <span className="font-mono text-[11px] font-semibold text-slate-900">
                  {health?.database.counts.financeTransactions ?? 0} Tx •{' '}
                  {health?.database.counts.visitorLogs ?? 0} Vis •{' '}
                  {health?.database.counts.errorLogsUnresolved ?? 0} Err
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Migration Trigger */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Terminal size={17} className="text-indigo-600" />
              Trigger Migration / Schema Push Manual
            </h2>
            <p className="text-xs text-slate-500">
              Menjalankan <code className="font-mono">npx prisma db push --skip-generate</code> secara aman untuk menyinkronkan schema Prisma ke PostgreSQL.
            </p>
          </div>
          <Button
            type="button"
            disabled={migrateMutation.isPending}
            onClick={() => migrateMutation.mutate()}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            {migrateMutation.isPending ? (
              <RefreshCw size={14} className="mr-1.5 animate-spin" />
            ) : (
              <Play size={14} className="mr-1.5" />
            )}
            {migrateMutation.isPending
              ? 'Menjalankan Migrasi...'
              : 'Jalankan Migrasi DB'}
          </Button>
        </div>

        {migrationResult && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              {migrationResult.ok ? (
                <CheckCircle2 size={14} className="text-emerald-600" />
              ) : (
                <XCircle size={14} className="text-rose-600" />
              )}
              <span className="font-semibold">
                {migrationResult.ok ? 'Berhasil' : 'Gagal'} ({migrationResult.durationMs} ms)
              </span>
            </div>
            <pre className="max-h-52 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] text-emerald-300">
              {migrationResult.output}
            </pre>
          </div>
        )}
      </div>

      {/* Cache Layer & Cron Jobs */}
      {health && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Cache Layer ({health.cache.mode === 'redis' ? 'Redis' : 'In-Memory TTL'})
                </h2>
                <p className="text-xs text-slate-500">
                  Menghemat hit API GitHub, GitLab &amp; Portfolio Summary
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={clearCacheMutation.isPending}
                onClick={() => clearCacheMutation.mutate()}
                className="h-8 text-xs"
              >
                Bersihkan Cache
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-[10px] text-slate-500">Cache Hits</p>
                <p className="font-mono text-base font-bold text-emerald-600">
                  {health.cache.hits}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-[10px] text-slate-500">Cache Miss</p>
                <p className="font-mono text-base font-bold text-slate-700">
                  {health.cache.misses}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <p className="text-[10px] text-slate-500">Mode</p>
                <p className="font-mono text-xs font-bold uppercase text-indigo-600">
                  {health.cache.mode}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
            <h2 className="text-base font-bold text-slate-900">
              Cron Jobs Otomatis
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Jadwal otomatis untuk Keuangan Kakeibo, Google Calendar, dan pembersihan log.
            </p>
            <div className="space-y-2">
              {health.cronJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{job.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        Setiap {job.intervalMinutes >= 60 ? `${job.intervalMinutes / 60}j` : `${job.intervalMinutes}m`}
                      </Badge>
                      <Badge
                        className={
                          job.lastStatus === 'ok'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                            : job.lastStatus === 'error'
                              ? 'bg-rose-100 text-rose-800 hover:bg-rose-100'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                        }
                      >
                        {job.lastStatus}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {job.lastMessage}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={runCronMutation.isPending}
                    onClick={() => runCronMutation.mutate(job.id)}
                    className="h-7 shrink-0 text-[11px]"
                  >
                    <Play size={11} className="mr-1" />
                    Jalankan
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Admin Config + Copy Config */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck size={17} className="text-emerald-600" />
              Admin Config &amp; Hosting Snapshot
            </h2>
            <p className="text-xs text-slate-500">
              Semua secret/API key disamarkan (masked) agar aman saat dibagikan atau di-backup.
            </p>
          </div>

          {configData && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={includeSecretsOnExport}
                  onChange={(e) => setIncludeSecretsOnExport(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Sertakan API Key
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={exportConfigMutation.isPending}
                onClick={() =>
                  exportConfigMutation.mutate(includeSecretsOnExport)
                }
              >
                <Download size={13} className="mr-1.5" />
                {exportConfigMutation.isPending
                  ? 'Exporting...'
                  : 'Export Config (.json)'}
              </Button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImportFileChange(e)}
                className="hidden"
              />
              <Button
                type="button"
                variant="default"
                size="sm"
                disabled={importConfigMutation.isPending}
                onClick={() => importInputRef.current?.click()}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Upload size={13} className="mr-1.5" />
                {importConfigMutation.isPending
                  ? 'Importing...'
                  : 'Import Config (.json)'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  void handleCopyText(
                    JSON.stringify(configData, null, 2),
                    'Config JSON',
                  )
                }
              >
                <Copy size={13} className="mr-1.5" />
                Copy Config (JSON)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  void handleCopyText(configData.envTemplate, 'Template .env')
                }
              >
                <Copy size={13} className="mr-1.5" />
                Copy .env Template
              </Button>
            </div>
          )}
        </div>

        {isConfigLoading || !configData ? (
          <div className="h-44 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Runtime & Secrets Checklist */}
            <div className="space-y-3 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Runtime &amp; Keamanan
              </p>
              <div className="space-y-2 rounded-xl border border-slate-200 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">PORT / ENV</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {configData.runtime.port} / {configData.runtime.nodeEnv}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Admin User</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {configData.runtime.adminUsername}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Frontend Origin</span>
                  <span className="truncate font-mono text-[11px] font-semibold text-slate-900">
                    {configData.runtime.frontendOrigin}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: 'DB URL', ok: configData.runtime.hasDatabaseUrl },
                    { label: 'JWT Secret', ok: configData.runtime.hasJwtSecret },
                    {
                      label: 'AES Key',
                      ok: configData.runtime.hasEncryptionKey,
                    },
                    { label: 'GH Token', ok: configData.runtime.hasGithubToken },
                  ].map((flag) => (
                    <Badge
                      key={flag.label}
                      className={
                        flag.ok
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                      }
                    >
                      {flag.label}: {flag.ok ? 'OK' : 'Fallback'}
                    </Badge>
                  ))}
                </div>
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Template .env Hosting
              </p>
              <pre className="max-h-48 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] text-slate-200">
                {configData.envTemplate}
              </pre>
            </div>

            {/* Active Integrations Table */}
            <div className="space-y-3 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Ringkasan Integrasi ({configData.integrations.length})
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Provider</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Target / DB</th>
                      <th className="px-3 py-2.5">Secret</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {configData.integrations.map((item) => (
                      <tr key={item.provider}>
                        <td className="px-3 py-2.5 font-mono font-bold uppercase text-slate-900">
                          {item.provider}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge
                            className={
                              item.isEnabled
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                            }
                          >
                            {item.isEnabled ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="max-w-[180px] truncate px-3 py-2.5 font-mono text-[11px] text-slate-600">
                          {item.database || item.baseUrl || item.username || '-'}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500">
                          {item.apiKeyPreview || (item.hasApiKey ? 'Tersimpan' : '-')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
