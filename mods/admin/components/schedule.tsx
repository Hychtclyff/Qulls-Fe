'use client';

import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  LayoutList,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { Calendar } from '@/common/components/public/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/common/components/public/ui/dialog';
import { Input } from '@/common/components/public/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/common/components/public/ui/popover';
import { Textarea } from '@/common/components/public/ui/textarea';
import { ActionButton } from './ui/ActionButton';
import { useSchedules } from '../hooks/useSchedules';
import type { ScheduleDTO } from '../services/schedules.service';

function combineDateAndTime(date: Date | undefined, time: string): string {
  if (!date) return '';
  const [hh = '09', mm = '00'] = (time || '09:00').split(':');
  const next = new Date(date);
  next.setHours(Number(hh) || 0, Number(mm) || 0, 0, 0);
  return next.toISOString();
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function toTimeInput(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function cleanDescription(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/<\/?(?:p|div|br|li|tr)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function toGoogleUtcStamp(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

function buildGoogleCalendarUrl(event: ScheduleDTO): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toGoogleUtcStamp(event.startTime)}/${toGoogleUtcStamp(event.endTime)}`,
  });
  const desc = cleanDescription(event.description);
  if (desc) {
    params.set('details', desc);
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function toLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isHolidayCategory(cat: string): boolean {
  const lower = cat.toLowerCase();
  return lower.includes('holiday') || lower.includes('libur');
}

export const Schedule = () => {
  const {
    schedules,
    isLoading,
    createSchedule,
    isCreating,
    updateSchedule,
    deleteSchedule,
    syncGoogle,
    isSyncingGoogle,
  } = useSchedules();
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('work');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [startClock, setStartClock] = useState('09:00');
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [endClock, setEndClock] = useState('10:00');

  // Selected event for Edit / Actions dialog
  const [activeEvent, setActiveEvent] = useState<ScheduleDTO | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('work');
  const [editStartDate, setEditStartDate] = useState<Date | undefined>(undefined);
  const [editStartClock, setEditStartClock] = useState('09:00');
  const [editEndDate, setEditEndDate] = useState<Date | undefined>(undefined);
  const [editEndClock, setEditEndClock] = useState('10:00');
  const [isUpdating, setIsUpdating] = useState(false);

  const openEventPanel = (ev: ScheduleDTO) => {
    setActiveEvent(ev);
    setEditTitle(ev.title);
    setEditDesc(cleanDescription(ev.description));
    setEditCategory(ev.category);
    setEditStartDate(new Date(ev.startTime));
    setEditStartClock(toTimeInput(ev.startTime));
    setEditEndDate(new Date(ev.endTime));
    setEditEndClock(toTimeInput(ev.endTime));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    const startIso = combineDateAndTime(editStartDate, editStartClock);
    const endIso = combineDateAndTime(editEndDate, editEndClock);
    if (editTitle.trim().length < 2 || !startIso || !endIso) return;
    setIsUpdating(true);
    try {
      await updateSchedule({
        id: activeEvent.id,
        payload: {
          title: editTitle.trim(),
          description: editDesc.trim() || null,
          category: editCategory.trim() || 'work',
          startTime: startIso,
          endTime: endIso,
        },
      });
      setActiveEvent(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const groupedSchedules = useMemo(
    () =>
      schedules.reduce<Record<string, ScheduleDTO[]>>((groups, event) => {
        const dateKey = event.startTime.slice(0, 10);
        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(event);
        return groups;
      }, {}),
    [schedules],
  );

  const sortedDates = useMemo(
    () => Object.keys(groupedSchedules).sort(),
    [groupedSchedules],
  );

  const todayKey = toLocalYmd(new Date());
  const todayCount = groupedSchedules[todayKey]?.length ?? 0;
  const holidayCount = schedules.filter((s) =>
    isHolidayCategory(s.category),
  ).length;
  const gcalCount = schedules.filter((s) =>
    s.category.toLowerCase().includes('google'),
  ).length;

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { date: Date | null; key: string }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ date: null, key: `empty-start-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      cells.push({ date, key: toLocalYmd(date) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ date: null, key: `empty-end-${cells.length}` });
    }
    return cells;
  }, [calendarMonth]);

  const handleOpenCreateForDate = (date: Date) => {
    setStartDate(date);
    setEndDate(date);
    setShowForm(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const startIso = combineDateAndTime(startDate, startClock);
    const endIso = combineDateAndTime(endDate, endClock);
    if (title.trim().length < 2 || !startIso || !endIso) return;
    await createSchedule({
      title: title.trim(),
      description: description.trim() || null,
      category: category.trim() || 'work',
      startTime: startIso,
      endTime: endIso,
    });
    setTitle('');
    setDescription('');
    setStartDate(undefined);
    setEndDate(undefined);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
            <CalendarDays className="text-indigo-600" size={22} />
            Jadwal, Hari Libur &amp; Google Calendar
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Klik tanggal untuk buat jadwal, klik event untuk edit/hapus/kirim ke Google Calendar, atau Sync otomatis (termasuk Hari Libur Nasional).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'calendar'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays size={13} />
              Kalender
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList size={13} />
              Timeline
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => syncGoogle?.()}
            disabled={isSyncingGoogle}
            className="h-9 gap-1.5 text-xs"
          >
            <RefreshCw
              size={14}
              className={isSyncingGoogle ? 'animate-spin' : ''}
            />
            {isSyncingGoogle ? 'Syncing Google...' : 'Sync Google Calendar'}
          </Button>
          <ActionButton
            variant="primary"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus size={16} /> New Event
          </ActionButton>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">Total Event</p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {schedules.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">Hari Ini</p>
          <p className="mt-1 font-mono text-xl font-bold text-indigo-600">
            {todayCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">Google Calendar</p>
          <p className="mt-1 font-mono text-xl font-bold text-blue-600">
            {gcalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-medium text-slate-500">Hari Libur</p>
          <p className="mt-1 font-mono text-xl font-bold text-rose-600">
            {holidayCount}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="space-y-3 rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Input
              type="text"
              placeholder="Judul event"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={2}
              className="h-9 text-xs"
            />
            <Input
              type="text"
              placeholder="Kategori (work / personal / holiday)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 text-xs"
            />
            <div className="flex items-center gap-1.5">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    aria-label="Start time"
                    className="h-9 flex-1 justify-start gap-1.5 bg-white text-xs font-normal text-slate-700"
                  >
                    <CalendarIcon size={13} className="text-indigo-600" />
                    {startDate
                      ? startDate.toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Tanggal mulai'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                  />
                </PopoverContent>
              </Popover>
              <Input
                type="time"
                aria-label="Start clock"
                value={startClock}
                onChange={(e) => setStartClock(e.target.value)}
                className="h-9 w-24 text-xs"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    aria-label="End time"
                    className="h-9 flex-1 justify-start gap-1.5 bg-white text-xs font-normal text-slate-700"
                  >
                    <CalendarIcon size={13} className="text-indigo-600" />
                    {endDate
                      ? endDate.toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Tanggal selesai'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                  />
                </PopoverContent>
              </Popover>
              <Input
                type="time"
                aria-label="End clock"
                value={endClock}
                onChange={(e) => setEndClock(e.target.value)}
                className="h-9 w-24 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              type="text"
              placeholder="Deskripsi singkat / catatan (opsional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-9 flex-1 text-xs"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={isCreating}
                className="h-9 bg-indigo-600 px-5 text-xs hover:bg-indigo-700"
              >
                {isCreating ? 'Menyimpan...' : 'Simpan Event'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="h-9 text-xs"
              >
                Batal
              </Button>
            </div>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : viewMode === 'calendar' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          {/* Month Navigation */}
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              {calendarMonth.toLocaleDateString('id-ID', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCalendarMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
                  )
                }
                className="h-8 w-8 p-0"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={15} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCalendarMonth(new Date())}
                className="h-8 px-2.5 text-xs"
              >
                Hari Ini
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCalendarMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
                  )
                }
                className="h-8 w-8 p-0"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day, idx) => (
              <div
                key={day}
                className={`py-1 ${idx === 6 ? 'text-rose-500' : ''}`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Monthly Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => {
              if (!cell.date) {
                return (
                  <div
                    key={cell.key}
                    className="min-h-[100px] rounded-xl border border-transparent bg-slate-50/50"
                  />
                );
              }
              const cellDate = cell.date;
              const dayEvents = groupedSchedules[cell.key] ?? [];
              const isToday = cell.key === todayKey;
              const hasHoliday = dayEvents.some((ev) =>
                isHolidayCategory(ev.category),
              );

              return (
                <div
                  key={cell.key}
                  onClick={() => handleOpenCreateForDate(cellDate)}
                  className={`group flex min-h-[100px] cursor-pointer flex-col gap-1 rounded-xl border p-2 transition hover:border-indigo-400 ${
                    isToday
                      ? 'border-indigo-300 bg-indigo-50/40'
                      : hasHoliday
                        ? 'border-rose-200 bg-rose-50/30'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isToday
                          ? 'bg-indigo-600 text-white'
                          : hasHoliday || cellDate.getDay() === 0
                            ? 'text-rose-600'
                            : 'text-slate-700'
                      }`}
                    >
                      {cellDate.getDate()}
                    </span>
                    <Plus
                      size={12}
                      className="text-slate-400 opacity-0 transition group-hover:opacity-100"
                    />
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => {
                      const isHoliday = isHolidayCategory(ev.category);
                      const isGoogle = ev.category
                        .toLowerCase()
                        .includes('google');
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEventPanel(ev);
                          }}
                          className={`flex w-full items-center justify-between gap-1 rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium transition hover:opacity-85 ${
                            isHoliday
                              ? 'bg-rose-100 text-rose-800'
                              : isGoogle
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          <span className="truncate">
                            {isHoliday
                              ? `🎉 ${ev.title}`
                              : `${formatTime(ev.startTime)} ${ev.title}`}
                          </span>
                        </button>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <p className="text-[10px] font-medium text-slate-400">
                        +{dayEvents.length - 3} lainnya
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : sortedDates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
          Belum ada jadwal. Tambahkan event baru atau klik <strong>Sync Google Calendar</strong>.
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => {
            const parsedDate = new Date(`${date}T00:00:00`);
            const isToday = date === todayKey;
            return (
              <div
                key={date}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-bold text-slate-900">
                      {parsedDate.getDate()}
                    </span>
                    <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      {parsedDate.toLocaleDateString('id-ID', {
                        weekday: 'long',
                      })}
                    </span>
                    {isToday && (
                      <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                        Hari Ini
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    {parsedDate.toLocaleDateString('id-ID', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {groupedSchedules[date]
                    .slice()
                    .sort((a, b) => a.startTime.localeCompare(b.startTime))
                    .map((event) => {
                      const isHoliday = isHolidayCategory(event.category);
                      const isGoogle = event.category
                        .toLowerCase()
                        .includes('google');
                      const cleanDesc = cleanDescription(event.description);
                      return (
                        <div
                          key={event.id}
                          className={`flex flex-col gap-2 rounded-xl border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                            isHoliday
                              ? 'border-rose-200 bg-rose-50/30 hover:border-rose-300'
                              : 'border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700">
                              <Clock size={12} className="text-indigo-600" />
                              {formatTime(event.startTime)} –{' '}
                              {formatTime(event.endTime)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900">
                                  {event.title}
                                </h4>
                                <Badge
                                  className={
                                    isHoliday
                                      ? 'bg-rose-100 text-rose-800 hover:bg-rose-100'
                                      : isGoogle
                                        ? 'bg-blue-100 text-blue-800 hover:bg-blue-100'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-100'
                                  }
                                >
                                  {event.category}
                                </Badge>
                              </div>
                              {cleanDesc && (
                                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                  {cleanDesc}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => openEventPanel(event)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                              <Pencil size={12} />
                              Edit
                            </button>
                            <a
                              href={buildGoogleCalendarUrl(event)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-indigo-600 transition hover:bg-indigo-50"
                            >
                              <ExternalLink size={12} />
                              Ke Google
                            </a>
                            <button
                              type="button"
                              aria-label={`Delete ${event.title}`}
                              onClick={() => deleteSchedule(event.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Action & Edit Modal */}
      <Dialog
        open={Boolean(activeEvent)}
        onOpenChange={(open) => {
          if (!open) setActiveEvent(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Kelola Jadwal</DialogTitle>
          </DialogHeader>
          {activeEvent && (
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Judul Event
                </label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  minLength={2}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <Input
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-1.5">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 flex-1 justify-start gap-1.5 text-xs font-normal"
                      >
                        <CalendarIcon size={13} className="text-indigo-600" />
                        {editStartDate
                          ? editStartDate.toLocaleDateString('id-ID')
                          : 'Mulai'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={editStartDate}
                        onSelect={setEditStartDate}
                      />
                    </PopoverContent>
                  </Popover>
                  <Input
                    type="time"
                    value={editStartClock}
                    onChange={(e) => setEditStartClock(e.target.value)}
                    className="h-9 w-24 text-xs"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 flex-1 justify-start gap-1.5 text-xs font-normal"
                      >
                        <CalendarIcon size={13} className="text-indigo-600" />
                        {editEndDate
                          ? editEndDate.toLocaleDateString('id-ID')
                          : 'Selesai'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={editEndDate}
                        onSelect={setEditEndDate}
                      />
                    </PopoverContent>
                  </Popover>
                  <Input
                    type="time"
                    value={editEndClock}
                    onChange={(e) => setEditEndClock(e.target.value)}
                    className="h-9 w-24 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Deskripsi
                </label>
                <Textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={async () => {
                      await deleteSchedule(activeEvent.id);
                      setActiveEvent(null);
                    }}
                  >
                    <Trash2 size={13} className="mr-1" />
                    Hapus
                  </Button>
                  <a
                    href={buildGoogleCalendarUrl(activeEvent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    <ExternalLink size={13} />
                    Ke Google Calendar
                  </a>
                </div>

                <Button
                  type="submit"
                  size="sm"
                  disabled={isUpdating}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {isUpdating ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
