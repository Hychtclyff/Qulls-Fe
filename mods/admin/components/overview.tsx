'use client';

import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  CalendarDays,
  Database,
  FolderGit2,
  Globe,
  ListTodo,
  Server,
  User,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { useQuery } from '@tanstack/react-query';
import { useSummary } from '@/mods/home/hooks/use-summary';
import { contactApi } from '../services/contact.service';
import { systemApi } from '../services/system.service';
import { useTasks } from '../hooks/useTasks';
import { useSchedules } from '../hooks/useSchedules';
import { FinanceOverviewChart } from './shared/financeOverviewChart';
import { SystemActivityOverview } from './shared/systemActivityOverview';
import type { AdminTab } from './ui/sidebar';

interface OverviewProps {
  onNavigate?: (tab: AdminTab) => void;
}

export const Overview = ({ onNavigate }: OverviewProps) => {
  const {
    profile,
    projects,
    skills,
    experiences,
    certifications,
    isLoading: isSummaryLoading,
  } = useSummary();
  const { tasks, isLoading: isTasksLoading } = useTasks();
  const { schedules, isLoading: isSchedulesLoading } = useSchedules();
  const { data: messages = [] } = useQuery({
    queryKey: ['admin-contact-messages'],
    queryFn: contactApi.getAll,
  });
  const { data: systemHealth } = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: systemApi.getHealth,
  });

  const isLoading = isSummaryLoading || isTasksLoading || isSchedulesLoading;
  const openTasks = tasks.filter((t) => t.status !== 'done').length;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;

  const stats: {
    label: string;
    value: number;
    icon: typeof FolderGit2;
    tab?: AdminTab;
  }[] = [
    { label: 'Public Projects', value: projects.length, icon: FolderGit2, tab: 'projects' },
    { label: 'Skills', value: skills.length, icon: Wrench },
    { label: 'Experiences', value: experiences.length, icon: Briefcase },
    { label: 'Certifications', value: certifications.length, icon: Award },
    { label: 'Open Tasks', value: openTasks, icon: ListTodo, tab: 'tasks' },
    { label: 'Scheduled Events', value: schedules.length, icon: CalendarDays, tab: 'schedules' },
    { label: 'Pesan Masuk (Unread)', value: unreadMessages, icon: Bell, tab: 'messages' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <User size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {profile?.fullName ?? 'Portfolio Administrator'}
            </h2>
            <p className="text-xs text-slate-500">
              {profile?.roleEn ?? 'Manage portfolio content, projects, tasks, and schedules.'}
            </p>
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('profiles')}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Edit Profile
          </button>
        )}
      </div>

      {/* Live Health Strip: FE / BE / DB */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Globe size={14} className="text-cyan-600" />
            FE:
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              Online
            </Badge>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Server size={14} className="text-indigo-600" />
            BE:
            <Badge
              className={
                systemHealth?.health.backend.status === 'healthy'
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
              }
            >
              {systemHealth
                ? `${systemHealth.health.backend.status} (${systemHealth.rttMs}ms)`
                : 'Checking...'}
            </Badge>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Database size={14} className="text-emerald-600" />
            DB:
            <Badge
              className={
                systemHealth?.health.database.status === 'healthy'
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-rose-100 text-rose-800 hover:bg-rose-100'
              }
            >
              {systemHealth
                ? `${systemHealth.health.database.status} (${systemHealth.health.database.latencyMs}ms)`
                : 'Checking...'}
            </Badge>
          </span>
        </div>

        {onNavigate && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('system')}
            className="h-7 gap-1 text-xs text-indigo-600"
          >
            System &amp; Config
            <ArrowRight size={12} />
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-2xl bg-slate-200/60" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((item) => (
            <div
              key={item.label}
              onClick={() => item.tab && onNavigate?.(item.tab)}
              className={`flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors ${
                item.tab && onNavigate ? 'cursor-pointer hover:border-blue-300' : ''
              }`}
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
                  {new Intl.NumberFormat('id-ID').format(item.value)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                <item.icon size={20} />
              </div>
            </div>
          ))}
        </div>
      )}

      <FinanceOverviewChart onNavigate={onNavigate} />

      {/* 1-Week Schedule Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarDays size={17} className="text-indigo-600" />
              Jadwal 1 Minggu (7 Hari ke Depan)
            </h3>
            <p className="text-xs text-slate-500">
              Ringkasan agenda, hari libur, dan jadwal Google Calendar minggu ini
            </p>
          </div>
          {onNavigate && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate('schedules')}
              className="h-8 gap-1.5 text-xs"
            >
              Kelola Jadwal
              <ArrowRight size={13} />
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
          {Array.from({ length: 7 }, (_, offset) => {
            const d = new Date();
            d.setDate(d.getDate() + offset);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const key = `${y}-${m}-${day}`;
            const isToday = offset === 0;
            const dayEvents = schedules
              .filter((s) => s.startTime.slice(0, 10) === key)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            const hasHoliday = dayEvents.some((ev) => {
              const cat = ev.category.toLowerCase();
              return cat.includes('holiday') || cat.includes('libur');
            });

            return (
              <div
                key={key}
                onClick={() => onNavigate?.('schedules')}
                className={`flex min-h-[120px] flex-col gap-2 rounded-xl border p-3 transition ${
                  onNavigate ? 'cursor-pointer hover:border-indigo-400' : ''
                } ${
                  isToday
                    ? 'border-indigo-300 bg-indigo-50/40'
                    : hasHoliday
                      ? 'border-rose-200 bg-rose-50/30'
                      : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                  <div>
                    <p
                      className={`text-[10px] font-semibold uppercase ${
                        d.getDay() === 0 || hasHoliday
                          ? 'text-rose-500'
                          : 'text-slate-500'
                      }`}
                    >
                      {d.toLocaleDateString('id-ID', { weekday: 'short' })}
                    </p>
                    <p className="font-mono text-sm font-bold text-slate-900">
                      {d.toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  {isToday && (
                    <Badge className="bg-indigo-600 px-1.5 py-0 text-[9px] text-white hover:bg-indigo-600">
                      Hari Ini
                    </Badge>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  {dayEvents.length === 0 ? (
                    <p className="text-[11px] text-slate-400">Tidak ada agenda</p>
                  ) : (
                    dayEvents.slice(0, 3).map((ev) => {
                      const cat = ev.category.toLowerCase();
                      const isHoliday =
                        cat.includes('holiday') || cat.includes('libur');
                      const timeStr = new Date(ev.startTime).toLocaleTimeString(
                        'id-ID',
                        { hour: '2-digit', minute: '2-digit', hour12: false },
                      );
                      return (
                        <div
                          key={ev.id}
                          className={`rounded-lg px-2 py-1 text-[10px] font-medium ${
                            isHoliday
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-white text-slate-800 shadow-2xs'
                          }`}
                        >
                          <span className="font-mono text-[9px] text-indigo-600">
                            {isHoliday ? '🎉 Libur' : timeStr}
                          </span>{' '}
                          <span className="line-clamp-1">{ev.title}</span>
                        </div>
                      );
                    })
                  )}
                  {dayEvents.length > 3 && (
                    <p className="text-[10px] font-medium text-slate-400">
                      +{dayEvents.length - 3} agenda lagi
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <SystemActivityOverview onNavigate={onNavigate} />
    </div>
  );
};
