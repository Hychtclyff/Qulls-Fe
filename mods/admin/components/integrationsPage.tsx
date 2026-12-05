'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Database,
  Github,
  Gitlab,
  KeyRound,
  Mail,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { Input } from '@/common/components/public/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import { handleApiError } from '@/common/utils/error-handler';
import { integrationsApi } from '../services/integrations.service';

export const IntegrationsPage = () => {
  const queryClient = useQueryClient();

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['admin-integrations'],
    queryFn: integrationsApi.getAll,
  });

  const githubSetting = settings.find((s) => s.provider === 'github');
  const gitlabSetting = settings.find((s) => s.provider === 'gitlab');
  const odooSetting = settings.find((s) => s.provider === 'odoo');
  const uploadThingSetting = settings.find((s) => s.provider === 'uploadthing');
  const emailSetting = settings.find((s) => s.provider === 'email');
  const geminiSetting = settings.find((s) => s.provider === 'gemini');
  const discordSetting = settings.find((s) => s.provider === 'discord');
  const gcalSetting = settings.find((s) => s.provider === 'google_calendar');

  const [ghUsernameDraft, setGhUsernameDraft] = useState<string | null>(null);
  const [ghApiKey, setGhApiKey] = useState('');
  const [ghEnabledDraft, setGhEnabledDraft] = useState<boolean | null>(null);

  const [glBaseUrlDraft, setGlBaseUrlDraft] = useState<string | null>(null);
  const [glUsernameDraft, setGlUsernameDraft] = useState<string | null>(null);
  const [glApiKey, setGlApiKey] = useState('');
  const [glEnabledDraft, setGlEnabledDraft] = useState<boolean | null>(null);

  const [odooUrlDraft, setOdooUrlDraft] = useState<string | null>(null);
  const [odooDbDraft, setOdooDbDraft] = useState<string | null>(null);
  const [odooUserDraft, setOdooUserDraft] = useState<string | null>(null);
  const [odooApiKey, setOdooApiKey] = useState('');
  const [odooEnabledDraft, setOdooEnabledDraft] = useState<boolean | null>(null);

  const [utApiKey, setUtApiKey] = useState('');
  const [utAppIdDraft, setUtAppIdDraft] = useState<string | null>(null);
  const [utEnabledDraft, setUtEnabledDraft] = useState<boolean | null>(null);

  const [emailHostDraft, setEmailHostDraft] = useState<string | null>(null);
  const [emailPortDraft, setEmailPortDraft] = useState<string | null>(null);
  const [emailUserDraft, setEmailUserDraft] = useState<string | null>(null);
  const [emailPass, setEmailPass] = useState('');
  const [emailEnabledDraft, setEmailEnabledDraft] = useState<boolean | null>(null);

  const [geminiModelDraft, setGeminiModelDraft] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [geminiEnabledDraft, setGeminiEnabledDraft] = useState<boolean | null>(null);

  const [discordBotNameDraft, setDiscordBotNameDraft] = useState<string | null>(null);
  const [discordMentionDraft, setDiscordMentionDraft] = useState<string | null>(null);
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState('');
  const [discordChannelsDraft, setDiscordChannelsDraft] = useState<string[] | null>(null);
  const [discordEnabledDraft, setDiscordEnabledDraft] = useState<boolean | null>(null);

  const [gcalCategoryDraft, setGcalCategoryDraft] = useState<string | null>(null);
  const [gcalIcsUrl, setGcalIcsUrl] = useState('');
  const [gcalEnabledDraft, setGcalEnabledDraft] = useState<boolean | null>(null);

  const ghUsername = ghUsernameDraft ?? githubSetting?.username ?? 'Hychtclyff';
  const ghEnabled = ghEnabledDraft ?? githubSetting?.isEnabled ?? true;
  const glBaseUrl = glBaseUrlDraft ?? gitlabSetting?.baseUrl ?? 'https://gitlab.com';
  const glUsername = glUsernameDraft ?? gitlabSetting?.username ?? '';
  const glEnabled = glEnabledDraft ?? gitlabSetting?.isEnabled ?? true;
  const odooUrl = odooUrlDraft ?? odooSetting?.baseUrl ?? '';
  const odooDb = odooDbDraft ?? odooSetting?.database ?? '';
  const odooUser = odooUserDraft ?? odooSetting?.username ?? '';
  const odooEnabled = odooEnabledDraft ?? odooSetting?.isEnabled ?? false;
  const utAppId = utAppIdDraft ?? uploadThingSetting?.database ?? '';
  const utEnabled = utEnabledDraft ?? uploadThingSetting?.isEnabled ?? false;
  const emailHost = emailHostDraft ?? emailSetting?.baseUrl ?? 'imap.gmail.com';
  const emailPort = emailPortDraft ?? emailSetting?.database ?? '993';
  const emailUser = emailUserDraft ?? emailSetting?.username ?? '';
  const emailEnabled = emailEnabledDraft ?? emailSetting?.isEnabled ?? false;
  const rawGeminiModel = geminiModelDraft ?? geminiSetting?.database ?? 'gemini-3.5-flash-lite';
  const geminiModel = rawGeminiModel.startsWith('gemini-2.5')
    ? 'gemini-3.5-flash-lite'
    : rawGeminiModel;
  const geminiEnabled = geminiEnabledDraft ?? geminiSetting?.isEnabled ?? false;

  const discordBotName = discordBotNameDraft ?? discordSetting?.username ?? 'Qulls System';
  const discordMention = discordMentionDraft ?? discordSetting?.baseUrl ?? '@quls.';
  const discordChannels =
    discordChannelsDraft ??
    (discordSetting?.database
      ? discordSetting.database
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : ['finance', 'errors', 'contact']);
  const discordEnabled = discordEnabledDraft ?? discordSetting?.isEnabled ?? false;

  const gcalCategory =
    gcalCategoryDraft ?? gcalSetting?.database ?? 'google-calendar';
  const gcalEnabled = gcalEnabledDraft ?? gcalSetting?.isEnabled ?? false;

  const saveMutation = useMutation({
    mutationFn: ({
      provider,
      payload,
    }: {
      provider: 'github' | 'odoo' | 'gitlab' | 'uploadthing' | 'email' | 'gemini' | 'discord' | 'google_calendar';
      payload: {
        isEnabled?: boolean;
        baseUrl?: string | null;
        username?: string | null;
        database?: string | null;
        apiKey?: string | null;
      };
    }) => integrationsApi.upsert(provider, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
      queryClient.invalidateQueries({ queryKey: ['github-repo-all'] });
      queryClient.invalidateQueries({ queryKey: ['github-contributions'] });
      toast.success(`Pengaturan ${variables.provider.toUpperCase()} berhasil disimpan`);
      if (variables.provider === 'github') setGhApiKey('');
      if (variables.provider === 'gitlab') setGlApiKey('');
      if (variables.provider === 'odoo') setOdooApiKey('');
      if (variables.provider === 'uploadthing') setUtApiKey('');
      if (variables.provider === 'email') setEmailPass('');
      if (variables.provider === 'gemini') setGeminiApiKey('');
      if (variables.provider === 'discord') setDiscordWebhookUrl('');
      if (variables.provider === 'google_calendar') setGcalIcsUrl('');
    },
    onError: (err) => handleApiError(err, 'Gagal menyimpan pengaturan integrasi'),
  });

  const testOdooMutation = useMutation({
    mutationFn: integrationsApi.testOdoo,
    onSuccess: (res) => {
      if (res.connected) {
        toast.success(`Terhubung ke Odoo (${res.serverVersion ?? 'OK'})`, {
          description: res.message,
        });
      } else {
        toast.error(res.message);
      }
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
    },
    onError: (err) => handleApiError(err, 'Gagal menguji koneksi Odoo'),
  });

  const handleSaveGithub = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'github',
      payload: {
        isEnabled: ghEnabled,
        username: ghUsername.trim() || null,
        ...(ghApiKey.trim() ? { apiKey: ghApiKey.trim() } : {}),
      },
    });
  };

  const handleSaveGitlab = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'gitlab',
      payload: {
        isEnabled: glEnabled,
        baseUrl: glBaseUrl.trim() || 'https://gitlab.com',
        username: glUsername.trim() || null,
        ...(glApiKey.trim() ? { apiKey: glApiKey.trim() } : {}),
      },
    });
  };

  const handleSaveOdoo = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'odoo',
      payload: {
        isEnabled: odooEnabled,
        baseUrl: odooUrl.trim() || null,
        database: odooDb.trim() || null,
        username: odooUser.trim() || null,
        ...(odooApiKey.trim() ? { apiKey: odooApiKey.trim() } : {}),
      },
    });
  };

  const handleSaveUploadThing = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'uploadthing',
      payload: {
        isEnabled: utEnabled,
        database: utAppId.trim() || null,
        ...(utApiKey.trim() ? { apiKey: utApiKey.trim() } : {}),
      },
    });
  };

  const testGeminiMutation = useMutation({
    mutationFn: integrationsApi.testGemini,
    onSuccess: (res) => {
      if (res.connected) {
        toast.success(`Terhubung ke Gemini AI Studio (${res.model ?? 'OK'})`);
      } else {
        toast.error(res.message);
      }
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
    },
    onError: (err) => handleApiError(err, 'Gagal menguji koneksi Gemini AI Studio'),
  });

  const handleSaveGemini = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'gemini',
      payload: {
        isEnabled: geminiEnabled,
        database: geminiModel,
        ...(geminiApiKey.trim() ? { apiKey: geminiApiKey.trim() } : {}),
      },
    });
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'email',
      payload: {
        isEnabled: emailEnabled,
        baseUrl: emailHost.trim() || 'imap.gmail.com',
        database: emailPort.trim() || '993',
        username: emailUser.trim() || null,
        ...(emailPass.trim() ? { apiKey: emailPass.trim() } : {}),
      },
    });
  };

  const testDiscordMutation = useMutation({
    mutationFn: integrationsApi.testDiscord,
    onSuccess: (res) => {
      if (res.connected) {
        toast.success('Notifikasi tes berhasil dikirim ke Discord!');
      } else {
        toast.error(res.message);
      }
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
    },
    onError: (err) => handleApiError(err, 'Gagal mengirim tes notifikasi Discord'),
  });

  const handleToggleDiscordChannel = (channel: string) => {
    const exists = discordChannels.includes(channel);
    const next = exists
      ? discordChannels.filter((c) => c !== channel)
      : [...discordChannels, channel];
    setDiscordChannelsDraft(next);
  };

  const handleSaveDiscord = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'discord',
      payload: {
        isEnabled: discordEnabled,
        username: discordBotName.trim() || 'Qulls System',
        baseUrl: discordMention.trim() || '@quls.',
        database: discordChannels.join(',') || 'finance,errors,contact',
        ...(discordWebhookUrl.trim() ? { apiKey: discordWebhookUrl.trim() } : {}),
      },
    });
  };

  const testGcalMutation = useMutation({
    mutationFn: integrationsApi.testGoogleCalendar,
    onSuccess: (res) => {
      if (res.connected) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
    },
    onError: (err) => handleApiError(err, 'Gagal menguji feed Google Calendar'),
  });

  const handleSaveGcal = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      provider: 'google_calendar',
      payload: {
        isEnabled: gcalEnabled,
        database: gcalCategory.trim() || 'google-calendar',
        ...(gcalIcsUrl.trim() ? { apiKey: gcalIcsUrl.trim() } : {}),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">Integrations & API Sync</h1>
        <p className="text-sm text-slate-500">
          Kelola API key GitHub secara dinamis (untuk sinkronisasi kalender kontribusi & akses repo
          organisasi) serta konfigurasi sinkronisasi Odoo ERP.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* GitHub Dynamic API Key Card */}
          <form
            onSubmit={handleSaveGithub}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Github size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">GitHub API Sync</h2>
                    <p className="text-xs text-slate-500">
                      Calendar kontribusi & repository organisasi
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    githubSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                  }
                >
                  {githubSetting?.hasApiKey ? 'API Key Aktif' : 'Belum Ada Token'}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">GitHub Username</label>
                <Input
                  value={ghUsername}
                  onChange={(e) => setGhUsernameDraft(e.target.value)}
                  placeholder="Hychtclyff"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-indigo-600" />
                    Personal Access Token (PAT)
                  </span>
                  {githubSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {githubSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={ghApiKey}
                  onChange={(e) => setGhApiKey(e.target.value)}
                  placeholder={
                    githubSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti token'
                      : 'ghp_xxxxxxxxxxxx'
                  }
                />
                <p className="text-[11px] text-slate-400">
                  Scope yang disarankan: <code className="font-mono">read:user</code>,{' '}
                  <code className="font-mono">read:org</code>,{' '}
                  <code className="font-mono">repo</code>.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={ghEnabled}
                  onChange={(e) => setGhEnabledDraft(e.target.checked)}
                />
                Aktifkan sinkronisasi kalender GitHub real-time
              </label>
            </div>

            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="w-full bg-slate-900 hover:bg-indigo-600"
            >
              <Save size={14} className="mr-1.5" />
              Simpan Konfigurasi GitHub
            </Button>
          </form>

          {/* GitLab Dynamic API Key Card */}
          <form
            onSubmit={handleSaveGitlab}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
                    <Gitlab size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">GitLab API Sync</h2>
                    <p className="text-xs text-slate-500">
                      Sinkronisasi kalender aktivitas GitLab / Enterprise
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    gitlabSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                  }
                >
                  {gitlabSetting?.hasApiKey ? 'API Key Aktif' : 'Belum Ada Token'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">GitLab Base URL</label>
                  <Input
                    value={glBaseUrl}
                    onChange={(e) => setGlBaseUrlDraft(e.target.value)}
                    placeholder="https://gitlab.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">GitLab Username</label>
                  <Input
                    value={glUsername}
                    onChange={(e) => setGlUsernameDraft(e.target.value)}
                    placeholder="username_gitlab"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-orange-600" />
                    Personal Access Token (PAT)
                  </span>
                  {gitlabSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {gitlabSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={glApiKey}
                  onChange={(e) => setGlApiKey(e.target.value)}
                  placeholder={
                    gitlabSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti token'
                      : 'glpat-xxxxxxxxxxxx'
                  }
                />
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Cara ambil key: Buka GitLab →{' '}
                  <strong>Profile → Preferences → Access Tokens → Add new token</strong>, centang
                  scope <code className="font-mono">read_api</code> &{' '}
                  <code className="font-mono">read_user</code>.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={glEnabled}
                  onChange={(e) => setGlEnabledDraft(e.target.checked)}
                />
                Aktifkan sinkronisasi kalender GitLab real-time
              </label>
            </div>

            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="w-full bg-orange-600 hover:bg-orange-700"
            >
              <Save size={14} className="mr-1.5" />
              Simpan Konfigurasi GitLab
            </Button>
          </form>

          {/* Odoo ERP Sync Card */}
          <form
            onSubmit={handleSaveOdoo}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Database size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Odoo ERP Integration</h2>
                    <p className="text-xs text-slate-500">
                      Sinkronisasi proyek, tugas & jadwal dengan Odoo
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    odooSetting?.isEnabled
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {odooSetting?.isEnabled ? 'Siap Sync' : 'Nonaktif'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Odoo Server URL</label>
                  <Input
                    value={odooUrl}
                    onChange={(e) => setOdooUrlDraft(e.target.value)}
                    placeholder="https://erp.perusahaan.co.id"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Database Name</label>
                  <Input
                    value={odooDb}
                    onChange={(e) => setOdooDbDraft(e.target.value)}
                    placeholder="odoo_prod"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Username / Email</label>
                  <Input
                    value={odooUser}
                    onChange={(e) => setOdooUserDraft(e.target.value)}
                    placeholder="admin@odoo.local"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Odoo API Key / Password</span>
                  {odooSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {odooSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={odooApiKey}
                  onChange={(e) => setOdooApiKey(e.target.value)}
                  placeholder={
                    odooSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti API key'
                      : 'Masukkan API key Odoo'
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={odooEnabled}
                    onChange={(e) => setOdooEnabledDraft(e.target.checked)}
                  />
                  Aktifkan modul sinkronisasi Odoo
                </label>
                {odooSetting?.lastSyncedAt && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600">
                    <CheckCircle2 size={11} />
                    Terakhir diuji: {new Date(odooSetting.lastSyncedAt).toLocaleDateString('id-ID')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                <Save size={14} className="mr-1.5" />
                Simpan Odoo
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={testOdooMutation.isPending || !odooSetting?.baseUrl}
                onClick={() => testOdooMutation.mutate()}
              >
                <RefreshCw
                  size={14}
                  className={`mr-1.5 ${testOdooMutation.isPending ? 'animate-spin' : ''}`}
                />
                Test Koneksi
              </Button>
            </div>
          </form>

          {/* Cloud Image Storage (UploadThing) Card */}
          <form
            onSubmit={handleSaveUploadThing}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                    <Cloud size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Cloud Image (UploadThing)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Penyimpanan gambar drag & drop (Karir, Pendidikan, Profil)
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    uploadThingSetting?.isEnabled && uploadThingSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {uploadThingSetting?.isEnabled && uploadThingSetting?.hasApiKey
                    ? 'UploadThing Aktif'
                    : 'Fallback Lokal'}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  UploadThing App ID (Opsional)
                </label>
                <Input
                  value={utAppId}
                  onChange={(e) => setUtAppIdDraft(e.target.value)}
                  placeholder="app_xxxxxxxx"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-red-600" />
                    UploadThing Secret Key
                  </span>
                  {uploadThingSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {uploadThingSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={utApiKey}
                  onChange={(e) => setUtApiKey(e.target.value)}
                  placeholder={
                    uploadThingSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti key'
                      : 'sk_live_xxxxxxxxxxxx'
                  }
                />
                <p className="text-[11px] text-slate-400">
                  Ambil Secret Key dari Dashboard UploadThing → API Keys (
                  <code className="font-mono">sk_live_...</code>). Jika belum diisi, upload drag &
                  drop tetap tersimpan di server lokal.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={utEnabled}
                  onChange={(e) => setUtEnabledDraft(e.target.checked)}
                />
                Gunakan UploadThing untuk upload gambar
              </label>
            </div>

            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              <Save size={14} className="mr-1.5" />
              Simpan UploadThing
            </Button>
          </form>

          {/* Email Transaction Tracker (IMAP) Card */}
          <form
            onSubmit={handleSaveEmail}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Email Tracker (IMAP Kakeibo)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Catat otomatis mutasi BCA, Mandiri, GoPay, OVO, DANA, ShopeePay
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    emailSetting?.isEnabled && emailSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {emailSetting?.isEnabled && emailSetting?.hasApiKey ? 'IMAP Aktif' : 'Nonaktif'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">IMAP Host</label>
                  <Input
                    value={emailHost}
                    onChange={(e) => setEmailHostDraft(e.target.value)}
                    placeholder="imap.gmail.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Port</label>
                  <Input
                    value={emailPort}
                    onChange={(e) => setEmailPortDraft(e.target.value)}
                    placeholder="993"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Alamat Email</label>
                <Input
                  type="email"
                  value={emailUser}
                  onChange={(e) => setEmailUserDraft(e.target.value)}
                  placeholder="nama@gmail.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>App Password (16 Karakter)</span>
                  {emailSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {emailSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={emailPass}
                  onChange={(e) => setEmailPass(e.target.value)}
                  placeholder={
                    emailSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti password'
                      : 'xxxx xxxx xxxx xxxx'
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={emailEnabled}
                  onChange={(e) => setEmailEnabledDraft(e.target.checked)}
                />
                Aktifkan sinkronisasi transaksi email otomatis
              </label>
            </div>

            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              <Save size={14} className="mr-1.5" />
              Simpan Email Tracker
            </Button>
          </form>

          {/* Google Gemini AI Studio Card */}
          <form
            onSubmit={handleSaveGemini}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Google Gemini (AI Studio)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Smart parser keuangan Kakeibo & asisten AI admin
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    geminiSetting?.isEnabled && geminiSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {geminiSetting?.isEnabled && geminiSetting?.hasApiKey ? 'AI Aktif' : 'Nonaktif'}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Model Gemini</label>
                <Select value={geminiModel} onValueChange={(val) => setGeminiModelDraft(val)}>
                  <SelectTrigger className="w-full bg-white text-xs">
                    <SelectValue placeholder="Pilih model Gemini" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini-3.5-flash-lite">
                      gemini-3.5-flash-lite (Hemat &amp; Ringan — Email/Finance)
                    </SelectItem>
                    <SelectItem value="gemini-3.1-flash-lite">
                      gemini-3.1-flash-lite (Alternatif Ringan)
                    </SelectItem>
                    <SelectItem value="gemini-2.0-flash-lite">
                      gemini-2.0-flash-lite (Legacy Ringan)
                    </SelectItem>
                    <SelectItem value="gemini-3.5-flash">gemini-3.5-flash (Standar)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-blue-600" />
                    AI Studio API Key
                  </span>
                  {geminiSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {geminiSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder={
                    geminiSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti API key'
                      : 'AIzaSy...'
                  }
                />
                <p className="text-[11px] text-slate-400">
                  Ambil API key dari Google AI Studio (
                  <code className="font-mono">aistudio.google.com</code>).
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={geminiEnabled}
                  onChange={(e) => setGeminiEnabledDraft(e.target.checked)}
                />
                Aktifkan Gemini AI untuk Smart Quick Input Keuangan
              </label>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <Save size={14} className="mr-1.5" />
                Simpan Gemini AI
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={testGeminiMutation.isPending || !geminiSetting?.hasApiKey}
                onClick={() => testGeminiMutation.mutate()}
              >
                <RefreshCw
                  size={14}
                  className={`mr-1.5 ${testGeminiMutation.isPending ? 'animate-spin' : ''}`}
                />
                Test AI
              </Button>
            </div>
          </form>

          {/* Discord Bot / Webhook Notification Card */}
          <form
            onSubmit={handleSaveDiscord}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Bell size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Discord Notifier (Bot / Webhook)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Kirim notif Keuangan, Error Sistem &amp; Pesan Masuk ke Discord
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    discordSetting?.isEnabled && discordSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {discordSetting?.isEnabled && discordSetting?.hasApiKey
                    ? 'Notif Aktif'
                    : 'Nonaktif'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Nama Bot Pengirim</label>
                  <Input
                    value={discordBotName}
                    onChange={(e) => setDiscordBotNameDraft(e.target.value)}
                    placeholder="Qulls System"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Tag / Mention Discord
                  </label>
                  <Input
                    value={discordMention}
                    onChange={(e) => setDiscordMentionDraft(e.target.value)}
                    placeholder="@quls. atau <@USER_ID>"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-indigo-600" />
                    Discord Webhook URL
                  </span>
                  {discordSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {discordSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={discordWebhookUrl}
                  onChange={(e) => setDiscordWebhookUrl(e.target.value)}
                  placeholder={
                    discordSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti Webhook URL'
                      : 'https://discord.com/api/webhooks/...'
                  }
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Jenis Notifikasi yang Dikirim
                </span>
                <div className="flex flex-wrap gap-3 pt-1">
                  {(
                    [
                      { id: 'finance', label: 'Keuangan & Email Sync' },
                      { id: 'errors', label: 'Error Sistem' },
                      { id: 'contact', label: 'Pesan Masuk' },
                    ] as const
                  ).map((ch) => (
                    <label key={ch.id} className="flex items-center gap-1.5 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={discordChannels.includes(ch.id)}
                        onChange={() => handleToggleDiscordChannel(ch.id)}
                      />
                      {ch.label}
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={discordEnabled}
                  onChange={(e) => setDiscordEnabledDraft(e.target.checked)}
                />
                Aktifkan pengiriman notifikasi otomatis ke Discord
              </label>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                <Save size={14} className="mr-1.5" />
                Simpan Discord
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={testDiscordMutation.isPending || !discordSetting?.hasApiKey}
                onClick={() => testDiscordMutation.mutate()}
              >
                <RefreshCw
                  size={14}
                  className={`mr-1.5 ${testDiscordMutation.isPending ? 'animate-spin' : ''}`}
                />
                Test Kirim
              </Button>
            </div>
          </form>

          {/* Google Calendar (ICS Feed) Card */}
          <form
            onSubmit={handleSaveGcal}
            className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <CalendarDays size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Google Calendar (Schedule Sync)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Sinkronisasi jadwal pribadi via Secret ICS URL
                    </p>
                  </div>
                </div>
                <Badge
                  className={
                    gcalSetting?.isEnabled && gcalSetting?.hasApiKey
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                  }
                >
                  {gcalSetting?.isEnabled && gcalSetting?.hasApiKey
                    ? 'Sync Aktif'
                    : 'Nonaktif'}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Kategori Default Event
                </label>
                <Input
                  value={gcalCategory}
                  onChange={(e) => setGcalCategoryDraft(e.target.value)}
                  placeholder="google-calendar"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound size={12} className="text-blue-600" />
                    Secret Address in iCal Format (.ics)
                  </span>
                  {gcalSetting?.apiKeyPreview && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Tersimpan: {gcalSetting.apiKeyPreview}
                    </span>
                  )}
                </label>
                <Input
                  type="password"
                  value={gcalIcsUrl}
                  onChange={(e) => setGcalIcsUrl(e.target.value)}
                  placeholder={
                    gcalSetting?.hasApiKey
                      ? 'Kosongkan jika tidak ingin mengganti URL ICS'
                      : 'https://calendar.google.com/calendar/ical/.../basic.ics'
                  }
                />
                <p className="text-[11px] text-slate-400">
                  Buka Google Calendar → Settings → Integrate calendar → salin <strong>Secret address in iCal format</strong>.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={gcalEnabled}
                  onChange={(e) => setGcalEnabledDraft(e.target.checked)}
                />
                Aktifkan sinkronisasi Google Calendar ke menu Schedules
              </label>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <Save size={14} className="mr-1.5" />
                Simpan Calendar
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={testGcalMutation.isPending || !gcalSetting?.hasApiKey}
                onClick={() => testGcalMutation.mutate()}
              >
                <RefreshCw
                  size={14}
                  className={`mr-1.5 ${testGcalMutation.isPending ? 'animate-spin' : ''}`}
                />
                Test Feed
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
