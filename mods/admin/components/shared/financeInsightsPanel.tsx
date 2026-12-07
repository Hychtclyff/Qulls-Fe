'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarDays,
  Layers,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/common/components/public/ui/tooltip';
import type {
  FinanceAccountDTO,
  FinanceTransactionDTO,
} from '../../services/finance.service';

interface FinanceInsightsPanelProps {
  transactions: FinanceTransactionDTO[];
  accounts: FinanceAccountDTO[];
  totalBalance: number;
}

type InsightRange = '7d' | '30d' | 'month' | 'all';

type SpendingCategoryKey =
  | 'merchant_qris'
  | 'external_transfer'
  | 'obligations'
  | 'cash_withdrawal'
  | 'bank_fees'
  | 'other';

const CATEGORY_META: Record<
  SpendingCategoryKey,
  { label: string; color: string; bg: string; badgeClass: string }
> = {
  merchant_qris: {
    label: 'Konsumsi & Merchant QRIS',
    color: 'bg-indigo-500',
    bg: 'bg-indigo-50',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  external_transfer: {
    label: 'Transfer & Kirim Dana Eksternal',
    color: 'bg-amber-500',
    bg: 'bg-amber-50',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  obligations: {
    label: 'Kewajiban, Cicilan & Langganan',
    color: 'bg-purple-500',
    bg: 'bg-purple-50',
    badgeClass: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  cash_withdrawal: {
    label: 'Penarikan Tunai ATM',
    color: 'bg-cyan-500',
    bg: 'bg-cyan-50',
    badgeClass: 'border-cyan-200 bg-cyan-50 text-cyan-700',
  },
  bank_fees: {
    label: 'Biaya Administrasi & Layanan',
    color: 'bg-rose-500',
    bg: 'bg-rose-50',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  other: {
    label: 'Pengeluaran Lainnya',
    color: 'bg-slate-500',
    bg: 'bg-slate-100',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

function toLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRp(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCompactRp(amount: number): string {
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}M`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}jt`;
  if (amount >= 1_000) return `${Math.round(amount / 1_000)}rb`;
  return `${Math.round(amount)}`;
}

function classifyExpenseCategory(tx: FinanceTransactionDTO): SpendingCategoryKey {
  const desc = tx.description.toLowerCase();
  if (
    /\b(biaya|admin|administrasi|notifikasi sms|biaya pemindahbukuan)\b|\.fee\d+/i.test(
      desc,
    ) ||
    tx.pillar === 'unexpected'
  ) {
    return 'bank_fees';
  }
  if (/\b(tarik tunai)\b/i.test(desc)) {
    return 'cash_withdrawal';
  }
  if (
    /\b(pembayaran pokok|sewa musy|angsuran|cicilan|google play|mytelkomsel|telkomsel|pln|pdam|bpjs|internet|wifi|tagihan)\b/i.test(
      desc,
    )
  ) {
    return 'obligations';
  }
  if (
    /\b(qris|warung|mie|ayam|geprek|bakso|kopi|roti|ketoprak|padang|salero|gacoan|mal |mall |stasiun|halte|mrt|purchase|gopay saldo -)\b/i.test(
      desc,
    )
  ) {
    return 'merchant_qris';
  }
  if (
    /\b(trf ke|bifast|ditransfer ke|transfer ke|topup|top up|gopay top up|dana topup|shopeepay)\b/i.test(
      desc,
    )
  ) {
    return 'external_transfer';
  }
  return 'other';
}

export const FinanceInsightsPanel = ({
  transactions,
  accounts,
  totalBalance,
}: FinanceInsightsPanelProps) => {
  const [range, setRange] = useState<InsightRange>('30d');
  const [accountId, setAccountId] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<SpendingCategoryKey | null>(null);

  const {
    dailySeries,
    categoryStats,
    totalExpense,
    totalIncome,
    avgDailyExpense,
    peakDay,
    activeExpenseDays,
    periodDeltaPct,
    runwayDays,
    drilldownTx,
  } = useMemo(() => {
    const now = new Date();
    const todayYmd = toLocalYmd(now);

    let startYmd = '1970-01-01';
    let prevStartYmd = '1970-01-01';
    let prevEndYmd = '1970-01-01';
    let daySpan = 30;

    if (range === '7d') {
      const s = new Date(now);
      s.setDate(s.getDate() - 6);
      startYmd = toLocalYmd(s);
      const ps = new Date(s);
      ps.setDate(ps.getDate() - 7);
      const pe = new Date(s);
      pe.setDate(pe.getDate() - 1);
      prevStartYmd = toLocalYmd(ps);
      prevEndYmd = toLocalYmd(pe);
      daySpan = 7;
    } else if (range === '30d') {
      const s = new Date(now);
      s.setDate(s.getDate() - 29);
      startYmd = toLocalYmd(s);
      const ps = new Date(s);
      ps.setDate(ps.getDate() - 30);
      const pe = new Date(s);
      pe.setDate(pe.getDate() - 1);
      prevStartYmd = toLocalYmd(ps);
      prevEndYmd = toLocalYmd(pe);
      daySpan = 30;
    } else if (range === 'month') {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      startYmd = toLocalYmd(s);
      const ps = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const pe = new Date(now.getFullYear(), now.getMonth(), 0);
      prevStartYmd = toLocalYmd(ps);
      prevEndYmd = toLocalYmd(pe);
      daySpan = now.getDate();
    }

    const excludedAccountIds = new Set(
      accounts.filter((a) => a.includeInAnalytics === false).map((a) => a.id),
    );

    const nonTransfer = transactions.filter((tx) => {
      if (tx.isInternalTransfer || tx.type === 'transfer') return false;
      if (accountId !== 'all') {
        const target = Number(accountId);
        if (tx.sourceAccountId !== target && tx.destAccountId !== target) {
          return false;
        }
        return true;
      }
      // When viewing all accounts, exclude pass-through accounts marked includeInAnalytics = false
      if (tx.type === 'income' && tx.destAccountId && excludedAccountIds.has(tx.destAccountId)) {
        return false;
      }
      if (tx.type === 'expense' && tx.sourceAccountId && excludedAccountIds.has(tx.sourceAccountId)) {
        return false;
      }
      return true;
    });

    const periodTx = nonTransfer.filter((tx) => {
      const ymd = toLocalYmd(new Date(tx.transactionDate));
      if (range === 'all') return true;
      return ymd >= startYmd && ymd <= todayYmd;
    });

    const prevExpense =
      range === 'all'
        ? 0
        : nonTransfer
            .filter((tx) => {
              if (tx.type !== 'expense') return false;
              const ymd = toLocalYmd(new Date(tx.transactionDate));
              return ymd >= prevStartYmd && ymd <= prevEndYmd;
            })
            .reduce((sum, tx) => sum + tx.amount, 0);

    const periodExpenses = periodTx.filter((tx) => tx.type === 'expense');
    const periodIncomes = periodTx.filter((tx) => tx.type === 'income');

    const sumExpense = periodExpenses.reduce((s, t) => s + t.amount, 0);
    const sumIncome = periodIncomes.reduce((s, t) => s + t.amount, 0);

    // Build daily buckets
    const bucketMap = new Map<
      string,
      { ymd: string; label: string; expense: number; income: number; count: number }
    >();

    if (range === 'all') {
      const sortedDates = Array.from(
        new Set(periodTx.map((t) => toLocalYmd(new Date(t.transactionDate)))),
      ).sort();
      const recentDates = sortedDates.slice(-45);
      daySpan = Math.max(1, sortedDates.length);
      for (const ymd of recentDates) {
        const d = new Date(`${ymd}T12:00:00`);
        bucketMap.set(ymd, {
          ymd,
          label: d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
          expense: 0,
          income: 0,
          count: 0,
        });
      }
    } else {
      const cursor = new Date(`${startYmd}T12:00:00`);
      const end = new Date(`${todayYmd}T12:00:00`);
      while (cursor <= end) {
        const ymd = toLocalYmd(cursor);
        bucketMap.set(ymd, {
          ymd,
          label: cursor.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
          }),
          expense: 0,
          income: 0,
          count: 0,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    const catMap = new Map<
      SpendingCategoryKey,
      { key: SpendingCategoryKey; total: number; count: number }
    >();
    (Object.keys(CATEGORY_META) as SpendingCategoryKey[]).forEach((k) => {
      catMap.set(k, { key: k, total: 0, count: 0 });
    });

    for (const tx of periodTx) {
      const ymd = toLocalYmd(new Date(tx.transactionDate));
      const b = bucketMap.get(ymd);
      if (tx.type === 'expense') {
        if (b) {
          b.expense += tx.amount;
          b.count += 1;
        }
        const cat = classifyExpenseCategory(tx);
        const cEntry = catMap.get(cat)!;
        cEntry.total += tx.amount;
        cEntry.count += 1;
      } else if (tx.type === 'income' && b) {
        b.income += tx.amount;
      }
    }

    const series = Array.from(bucketMap.values());
    const activeDays = series.filter((d) => d.expense > 0).length;
    const peak =
      series.reduce<{ ymd: string; label: string; expense: number } | null>(
        (best, cur) => (!best || cur.expense > best.expense ? cur : best),
        null,
      ) ?? null;

    const avgDaily = daySpan > 0 ? sumExpense / daySpan : 0;
    const deltaPct =
      range !== 'all' && prevExpense > 0
        ? Math.round(((sumExpense - prevExpense) / prevExpense) * 100)
        : null;

    const activeAccountBalance =
      accountId === 'all'
        ? totalBalance
        : (accounts.find((a) => String(a.id) === accountId)?.balance ?? 0);
    const runway =
      avgDaily > 0 && activeAccountBalance > 0
        ? Math.floor(activeAccountBalance / avgDaily)
        : null;

    const categories = Array.from(catMap.values())
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((c) => ({
        ...c,
        pct: sumExpense > 0 ? Math.round((c.total / sumExpense) * 100) : 0,
      }));

    const filteredDrilldown = periodExpenses
      .filter((tx) => {
        if (selectedDay && toLocalYmd(new Date(tx.transactionDate)) !== selectedDay) {
          return false;
        }
        if (selectedCategory && classifyExpenseCategory(tx) !== selectedCategory) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 20);

    return {
      dailySeries: series,
      categoryStats: categories,
      totalExpense: sumExpense,
      totalIncome: sumIncome,
      avgDailyExpense: avgDaily,
      peakDay: peak && peak.expense > 0 ? peak : null,
      activeExpenseDays: activeDays,
      periodDeltaPct: deltaPct,
      runwayDays: runway,
      drilldownTx: filteredDrilldown,
    };
  }, [transactions, accounts, totalBalance, range, accountId, selectedDay, selectedCategory]);

  const maxDailyExpense = useMemo(
    () => Math.max(1, ...dailySeries.map((d) => d.expense)),
    [dailySeries],
  );

  const avgLinePct =
    maxDailyExpense > 0
      ? Math.min(100, Math.round((avgDailyExpense / maxDailyExpense) * 100))
      : 0;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BarChart3 size={16} className="text-indigo-600" />
            Analitik Pengeluaran Harian &amp; Distribusi Alokasi Dana
          </h3>
          <p className="text-xs text-slate-500">
            Menampilkan arus pengeluaran nyata (tidak termasuk transfer internal antar rekening).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
            {(
              [
                { id: '7d', label: '7 Hari' },
                { id: '30d', label: '30 Hari' },
                { id: 'month', label: 'Bulan Ini' },
                { id: 'all', label: 'Semua' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id);
                  setSelectedDay(null);
                }}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  range === opt.id
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Select
            value={accountId}
            onValueChange={(v) => {
              setAccountId(v);
              setSelectedDay(null);
            }}
          >
            <SelectTrigger className="h-9 w-[190px] border-slate-200 bg-white text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Seluruh Rekening</SelectItem>
              {accounts.map((acc) => (
                <SelectItem key={acc.id} value={String(acc.id)}>
                  {acc.name} ({acc.provider})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Pengeluaran Periode</span>
            <TrendingDown size={15} className="text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-xl font-extrabold text-slate-900">
            {formatRp(totalExpense)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {periodDeltaPct === null ? (
              `Pemasukan periode: ${formatRp(totalIncome)}`
            ) : (
              <span
                className={
                  periodDeltaPct > 0 ? 'font-semibold text-rose-600' : 'font-semibold text-emerald-600'
                }
              >
                {periodDeltaPct > 0 ? `+${periodDeltaPct}%` : `${periodDeltaPct}%`} dibandingkan periode sebelumnya
              </span>
            )}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Rata-rata Pengeluaran Harian</span>
            <Activity size={15} className="text-indigo-600" />
          </div>
          <p className="mt-2 font-mono text-xl font-extrabold text-indigo-700">
            {formatRp(Math.round(avgDailyExpense))}
            <span className="text-xs font-normal text-slate-400"> /hari</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Aktif bertransaksi pada {activeExpenseDays} hari dalam rentang terpilih
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Puncak Pengeluaran Harian</span>
            <CalendarDays size={15} className="text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-xl font-extrabold text-slate-900">
            {peakDay ? formatRp(peakDay.expense) : 'Rp 0'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {peakDay
              ? `Tercatat pada ${peakDay.label} (${peakDay.ymd})`
              : 'Belum ada pengeluaran pada periode ini'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Proyeksi Ketahanan Saldo</span>
            <TrendingUp size={15} className="text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-xl font-extrabold text-emerald-700">
            {runwayDays !== null ? `${runwayDays} Hari` : 'Tidak Terdefinisi'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Estimasi berdasarkan laju konsumsi harian saat ini
          </p>
        </div>
      </div>

      {/* Main Visualizations Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Daily Spending Trend Chart */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-1 flex-col">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Tren Pengeluaran Harian
                </h4>
                <p className="text-[11px] text-slate-500">
                  Klik batang tanggal untuk meninjau rincian transaksi pada hari tersebut.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" />
                  Normal
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-rose-400" />
                  Di Atas Rata-rata
                </span>
                <span className="inline-flex items-center gap-1.5 text-rose-600">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-rose-500" />
                  Garis Rata-rata ({formatCompactRp(avgDailyExpense)})
                </span>
              </div>
            </div>

            {dailySeries.length === 0 ? (
              <div className="flex min-h-[240px] flex-1 items-center justify-center text-xs text-slate-400">
                Tidak ada data transaksi pada periode terpilih.
              </div>
            ) : (
              <div className="flex min-h-[240px] flex-1 gap-2 pt-3">
                {/* Y-Axis Scale */}
                <div className="flex w-11 shrink-0 flex-col justify-between pb-5 text-right font-mono text-[10px] text-slate-400">
                  <span>{formatCompactRp(maxDailyExpense)}</span>
                  <span>{formatCompactRp(Math.round(maxDailyExpense / 2))}</span>
                  <span>0</span>
                </div>

                {/* Chart Plot + X-Axis (shared scroll container so bars & labels stay aligned) */}
                <div className="relative flex flex-1 flex-col overflow-x-auto">
                  <div className="relative flex min-w-full flex-1 flex-col">
                    <div className="relative flex flex-1 items-end gap-1 border-b border-slate-200">
                      {/* Subtle Horizontal Gridlines */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-slate-100" />
                      <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-slate-100" />

                      {/* Average Threshold Line with Inline Label */}
                      {avgDailyExpense > 0 && (
                        <div
                          className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-rose-400"
                          style={{ bottom: `${Math.min(96, Math.max(4, avgLinePct))}%` }}
                        >
                          <span className="absolute right-0 -top-4 rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-rose-600 ring-1 ring-rose-200">
                            Rata-rata: {formatCompactRp(avgDailyExpense)}
                          </span>
                        </div>
                      )}

                      {dailySeries.map((day) => {
                        const pct = Math.max(
                          day.expense > 0 ? 5 : 2,
                          Math.round((day.expense / maxDailyExpense) * 100),
                        );
                        const isSelected = selectedDay === day.ymd;
                        const isAboveAvg =
                          day.expense > avgDailyExpense && avgDailyExpense > 0;
                        return (
                          <Tooltip key={day.ymd}>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedDay(isSelected ? null : day.ymd)
                                }
                                className="group relative flex h-full min-w-[14px] flex-1 items-end justify-center"
                              >
                                <div
                                  className={`w-full max-w-[26px] rounded-t-md transition-all ${
                                    isSelected
                                      ? 'bg-slate-900 ring-2 ring-indigo-300'
                                      : isAboveAvg
                                        ? 'bg-rose-400 group-hover:bg-rose-500'
                                        : day.expense > 0
                                          ? 'bg-indigo-500 group-hover:bg-indigo-600'
                                          : 'bg-slate-100'
                                  }`}
                                  style={{ height: `${pct}%` }}
                                />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="space-y-0.5 text-xs">
                              <p className="font-semibold">
                                {day.label} ({day.ymd})
                              </p>
                              <p className="font-mono">{formatRp(day.expense)}</p>
                              <p className="text-[10px] opacity-80">
                                {day.count} transaksi
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>

                    {/* X-Axis Labels */}
                    <div className="mt-1.5 flex shrink-0 items-center gap-1">
                      {dailySeries.map((day) => {
                        const isSelected = selectedDay === day.ymd;
                        const showLabel =
                          dailySeries.length <= 14 ||
                          day.ymd.endsWith('01') ||
                          day.ymd.endsWith('10') ||
                          day.ymd.endsWith('20') ||
                          isSelected;
                        return (
                          <span
                            key={`lbl-${day.ymd}`}
                            className={`min-w-[14px] flex-1 truncate text-center text-[9px] leading-none ${
                              isSelected
                                ? 'font-bold text-indigo-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {showLabel ? day.label : '\u00A0'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Daily Pattern Summary Strip (fills card cleanly & adds clear insights) */}
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="rounded-xl bg-rose-50/60 p-2.5">
              <p className="text-[10px] font-medium text-slate-500">
                Hari Di Atas Rata-rata
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-rose-700">
                {
                  dailySeries.filter(
                    (d) => avgDailyExpense > 0 && d.expense > avgDailyExpense,
                  ).length
                }{' '}
                hari
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/60 p-2.5">
              <p className="text-[10px] font-medium text-slate-500">
                Hari Tanpa Pengeluaran
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-emerald-700">
                {dailySeries.filter((d) => d.expense === 0).length} hari
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <p className="text-[10px] font-medium text-slate-500">
                Rata-rata per Hari Aktif
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                {formatCompactRp(
                  activeExpenseDays > 0
                    ? Math.round(totalExpense / activeExpenseDays)
                    : 0,
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Category Distribution Breakdown */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Layers size={15} className="text-indigo-600" />
                Distribusi Alokasi Pengeluaran
              </h4>
              <p className="text-[11px] text-slate-500">
                Klik kategori untuk menyaring daftar transaksi.
              </p>
            </div>
          </div>

          {categoryStats.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-xs text-slate-400">
              Belum ada pengeluaran tercatat.
            </div>
          ) : (
            <div className="space-y-3">
              {categoryStats.map((cat) => {
                const meta = CATEGORY_META[cat.key];
                const isSelected = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() =>
                      setSelectedCategory(isSelected ? null : cat.key)
                    }
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-50/50 ring-1 ring-indigo-200'
                        : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {meta.label}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {formatRp(cat.total)} ({cat.pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${meta.color}`}
                        style={{ width: `${Math.max(3, cat.pct)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {cat.count} transaksi tercatat
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Drill-down Transaction Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Rincian Transaksi{' '}
              {selectedDay ? `Tanggal ${selectedDay}` : ''}
              {selectedCategory ? ` • ${CATEGORY_META[selectedCategory].label}` : ''}
              {!selectedDay && !selectedCategory ? '(Nominal Tertinggi)' : ''}
            </h4>
            <p className="text-[11px] text-slate-500">
              Menampilkan hingga 20 transaksi sesuai kriteria penyaringan di atas.
            </p>
          </div>
          {(selectedDay || selectedCategory) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedDay(null);
                setSelectedCategory(null);
              }}
              className="h-8 text-xs"
            >
              Tampilkan Semua
            </Button>
          )}
        </div>

        {drilldownTx.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
            <ShieldAlert size={18} className="mx-auto mb-1.5 text-slate-300" />
            Tidak ada pengeluaran yang sesuai dengan filter pilihan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 pr-3">Kategori Alokasi</th>
                  <th className="py-2 pr-3">Rekening Sumber</th>
                  <th className="py-2 pr-3">Keterangan</th>
                  <th className="py-2 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {drilldownTx.map((tx) => {
                  const catKey = classifyExpenseCategory(tx);
                  const meta = CATEGORY_META[catKey];
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-slate-500">
                        {toLocalYmd(new Date(tx.transactionDate))}
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge variant="outline" className={`text-[10px] ${meta.badgeClass}`}>
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 text-slate-600">
                        {tx.sourceAccount?.name ?? '-'}
                      </td>
                      <td className="max-w-[360px] truncate py-2.5 pr-3 text-slate-800">
                        {tx.description}
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-right font-mono font-bold text-rose-600">
                        -{formatRp(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
    </TooltipProvider>
  );
};
