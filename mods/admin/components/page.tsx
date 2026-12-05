'use client';

import { useEffect, useState } from 'react';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/common/components/public/ui/sidebar';
import { AppSidebar, type AdminTab } from './ui/sidebar';
import { Overview } from './overview';
import { QuestBoard } from './questBoard';
import { Schedule } from './schedule';
import { ProfilePage } from './profilePage';
import { CareerPage } from './careerPage';
import { AchievementsPage } from './achievementsPage';
import { ProjectPage } from './projectsPage';
import { InboxPage } from './inboxPage';
import { IntegrationsPage } from './integrationsPage';
import { FinancePage } from './financePage';
import { ErrorLogsPage } from './errorLogsPage';
import { VisitorLogsPage } from './visitorLogsPage';
import { SystemConfigPage } from './systemConfigPage';
import { errorLogsApi } from '../services/errorLogs.service';
import { AdminGuard } from './adminGuard';
import { ThemeToggleButton } from '@/mods/home/components/ui/theme-toggle-button';

const TAB_TITLES: Record<AdminTab, string> = {
  overview: 'Overview',
  profiles: 'Profile & Social Links',
  career: 'Karir & Pendidikan',
  achievements: 'Pencapaian & Sertifikasi',
  projects: 'Projects & GitHub Sync',
  messages: 'Pesan Masuk Portfolio',
  finance: 'Manajemen Keuangan Kakeibo',
  integrations: 'Integrations & Sync (GitHub / GitLab / Odoo / UploadThing)',
  tasks: 'Tasks',
  schedules: 'Schedules',
  'error-logs': 'Log Error Sistem',
  'visitor-logs': 'Log Akses & Pengunjung Portfolio',
  system: 'System Health, Migration & Admin Config',
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  useEffect(() => {
    const onWindowError = (event: ErrorEvent) => {
      void errorLogsApi
        .reportClientError({
          source: 'frontend',
          level: 'error',
          path: window.location.pathname,
          message: event.message || 'Unhandled window error',
          stack: event.error instanceof Error ? event.error.stack ?? null : null,
          context: event.filename
            ? `${event.filename}:${event.lineno}:${event.colno}`
            : null,
        })
        .catch(() => undefined);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === 'string'
            ? reason
            : 'Unhandled Promise rejection';
      void errorLogsApi
        .reportClientError({
          source: 'frontend',
          level: 'error',
          path: window.location.pathname,
          message,
          stack: reason instanceof Error ? reason.stack ?? null : null,
        })
        .catch(() => undefined);
    };

    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  return (
    <AdminGuard>
      <div className="admin-shell flex min-h-dvh w-full overflow-x-hidden bg-slate-50 font-sans text-slate-800 dark:bg-slate-950 dark:text-slate-100">
        <SidebarProvider className="flex min-h-dvh w-full">
          <AppSidebar
            variant="inset"
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
          <SidebarInset className="min-w-0 bg-slate-50 dark:bg-slate-950">
            <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
              <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 sm:px-4 lg:px-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <SidebarTrigger className="-ml-1 shrink-0" />
                  <span className="truncate text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-100">
                    {TAB_TITLES[activeTab]}
                  </span>
                </div>
                <ThemeToggleButton label="Ganti tema Admin" />
              </header>

              <main className="custom-scrollbar w-full flex-1 overflow-y-auto p-3 sm:p-5 md:p-8">
                <div className="mx-auto w-full max-w-[1440px]">
                  {activeTab === 'overview' && <Overview onNavigate={setActiveTab} />}
                  {activeTab === 'tasks' && <QuestBoard />}
                  {activeTab === 'schedules' && <Schedule />}
                  {activeTab === 'profiles' && <ProfilePage />}
                  {activeTab === 'career' && <CareerPage />}
                  {activeTab === 'achievements' && <AchievementsPage />}
                  {activeTab === 'projects' && <ProjectPage />}
                  {activeTab === 'messages' && <InboxPage />}
                  {activeTab === 'finance' && <FinancePage />}
                  {activeTab === 'integrations' && <IntegrationsPage />}
                  {activeTab === 'error-logs' && <ErrorLogsPage />}
                  {activeTab === 'visitor-logs' && <VisitorLogsPage />}
                  {activeTab === 'system' && <SystemConfigPage />}
                </div>
              </main>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </AdminGuard>
  );
}
