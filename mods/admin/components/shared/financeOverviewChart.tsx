'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Lightbulb,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { handleApiError } from '@/common/utils/error-handler';
import {
  financeApi,
  type FinanceTransactionDTO,
} from '../../services/finance.service';
import type { AdminTab } from '../ui/sidebar';

interface FinanceOverviewChartProps {
  onNavigate?: (tab: AdminTab) => void;
}

const PILLAR_META = [
  { key: 'survival', label: 'Survival (Pokok)', color: '#3b82f6', dot: 'bg-blue-500' },
  { key: 'optional', label: 'Optional (Keinginan)', color: '#f59e0b', dot: 'bg-amber-500' },
  { key: 'culture', label: 'Culture (Pengembangan)', color: '#8b5cf6', dot: 'bg-purple-500' },
  { key: 'unexpected', label: 'Unexpected (Darurat)', color: '#f43f5e', dot: 'bg-rose-500' },
] as const;

function formatRp(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCompactRp(amount: number): string {
  if (amount >= 1_000_000_000) return `Rp${(amount / 1_000_000_000).toFixed(1)}M`;
  if (amount >= 1_000_000) return `Rp${(amount / 1_000_000).toFixed(1)}jt`;
  if (amount >= 1_000) return `Rp${Math.round(amount / 1_000)}rb`;
  return `Rp${Math.round(amount)}`;
}

function buildDailyCashflow(transactions: FinanceTransactionDTO[]) {
  const days: { key: string; label: string; income: number; expense: number }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
    days.push({ key, label, income: 0, expense: 0 });
  }

  const map = new Map(days.map((d) => [d.key, d]));
  for (const tx of transactions) {
    if (tx.isInternalTransfer) continue;
    const key = tx.transactionDate.slice(0, 10);
    const bucket = map.get(key);
    if (!bucket) continue;
    if (tx.type === 'income') bucket.income += tx.amount;
    if (tx.type === 'expense') bucket.expense += tx.amount;
  }

  return days;
}

export const FinanceOverviewChart = ({ onNavigate }: FinanceOverviewChartProps) => {
  const queryClient = useQueryClient();
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: financeApi.getSummary,
  });

  const { data: transactions = [], isLoading: isTxLoading } = useQuery({
    queryKey: ['finance-transactions'],
    queryFn: financeApi.listTransactions,
  });

  const { data: recurrings = [], isLoading: isRecLoading } = useQuery({
    queryKey: ['finance-recurring'],
    queryFn: financeApi.listRecurring,
  });

  const payRecurringMutation = useMutation({
    mutationFn: (id: number) => financeApi.payRecurring(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['finance-recurring'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['finance-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['finance-accounts'] });
      toast.success('Tagihan rutin dibayar & tercatat di Kakeibo');
    },
    onError: (err) => handleApiError(err, 'Gagal membayar tagihan rutin'),
  });

  const dailyData = useMemo(() => buildDailyCashflow(transactions), [transactions]);

  const maxDaily = useMemo(() => {
    const peak = Math.max(
      1,
      ...dailyData.flatMap((d) => [d.income, d.expense]),
    );
    return peak;
  }, [dailyData]);

  const totalBalance = summary?.totalBalance ?? 0;
  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpense ?? 0;
  const totalInternal = summary?.totalInternalTransfer ?? 0;
  const netCashflow = totalIncome - totalExpense;
  const savingRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  const pillarBreakdown = useMemo(() => {
    const byPillar = summary?.pillars ?? {
      survival: 0,
      optional: 0,
      culture: 0,
      unexpected: 0,
    };
    const totalPillarExpense = PILLAR_META.reduce(
      (acc, p) => acc + (byPillar[p.key] ?? 0),
      0,
    );
    return {
      total: totalPillarExpense,
      items: PILLAR_META.map((p) => {
        const value = byPillar[p.key] ?? 0;
        const pct = totalPillarExpense > 0 ? Math.round((value / totalPillarExpense) * 100) : 0;
        return { ...p, value, pct };
      }),
    };
  }, [summary]);

  const donutGradient = useMemo(() => {
    if (pillarBreakdown.total <= 0) {
      return 'conic-gradient(#e2e8f0 0deg 360deg)';
    }
    let accDeg = 0;
    const segments: string[] = [];
    for (const item of pillarBreakdown.items) {
      const deg = (item.value / pillarBreakdown.total) * 360;
      if (deg > 0) {
        segments.push(`${item.color} ${accDeg.toFixed(1)}deg ${(accDeg + deg).toFixed(1)}deg`);
        accDeg += deg;
      }
    }
    return `conic-gradient(${segments.join(', ')})`;
  }, [pillarBreakdown]);

  const activeRecurrings = useMemo(() => {
    const now = new Date();
    const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return [...recurrings]
      .filter((r) => r.isActive)
      .sort((a, b) => a.dueDay - b.dueDay)
      .map((r) => ({
        ...r,
        isPaidThisMonth: Boolean(r.lastPaidAt && r.lastPaidAt.slice(0, 7) === curYm),
      }));
  }, [recurrings]);

  const unpaidRecurringTotal = useMemo(
    () =>
      activeRecurrings
        .filter((r) => !r.isPaidThisMonth)
        .reduce((acc, r) => acc + r.amount, 0),
    [activeRecurrings],
  );

  const unpaidRecurringCount = useMemo(
    () => activeRecurrings.filter((r) => !r.isPaidThisMonth).length,
    [activeRecurrings],
  );

  const insights = useMemo(() => {
    const list: { tone: 'good' | 'warn' | 'info'; text: string }[] = [];

    if (unpaidRecurringCount > 0) {
      list.push({
        tone: 'warn',
        text: `Ada ${unpaidRecurringCount} tagihan rutin belum dibayar bulan ini (total ${formatRp(unpaidRecurringTotal)}).`,
      });
    }

    if (totalIncome === 0 && totalExpense === 0) {
      list.push({
        tone: 'info',
        text: 'Belum ada transaksi tercatat. Gunakan Smart Quick Input atau Sync Email di menu Keuangan Kakeibo.',
      });
      return list;
    }

    if (totalIncome > 0) {
      if (savingRate >= 20) {
        list.push({
          tone: 'good',
          text: `Saving rate sehat (${savingRate}%): surplus ${formatRp(netCashflow)} terjaga dari total pemasukan.`,
        });
      } else if (netCashflow >= 0) {
        list.push({
          tone: 'warn',
          text: `Saving rate masih tipis (${savingRate}%). Target ideal Kakeibo minimal 20% pemasukan ditabung.`,
        });
      } else {
        list.push({
          tone: 'warn',
          text: `Pengeluaran melampaui pemasukan sebesar ${formatRp(Math.abs(netCashflow))}. Evaluasi pos Optional.`,
        });
      }
    }

    const sortedPillars = [...pillarBreakdown.items].sort((a, b) => b.value - a.value);
    const topPillar = sortedPillars[0];
    if (topPillar && topPillar.value > 0) {
      list.push({
        tone: topPillar.key === 'optional' && topPillar.pct > 35 ? 'warn' : 'info',
        text: `Porsi terbesar ada di ${topPillar.label} (${topPillar.pct}% • ${formatRp(topPillar.value)}).`,
      });
    }

    if (totalInternal > 0) {
      list.push({
        tone: 'good',
        text: `${formatRp(totalInternal)} transfer antar rekening/e-wallet otomatis ditandai netral (bebas double-counting).`,
      });
    }

    return list;
  }, [
    unpaidRecurringCount,
    unpaidRecurringTotal,
    totalIncome,
    totalExpense,
    savingRate,
    netCashflow,
    pillarBreakdown,
    totalInternal,
  ]);

  const activeDay = dailyData.find((d) => d.key === hoveredDay) ?? dailyData[dailyData.length - 1];

  if (isSummaryLoading || isTxLoading || isRecLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-7" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-5" />
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Wallet size={17} className="text-indigo-600" />
            Analitik &amp; Insight Keuangan Kakeibo
          </h3>
          <p className="text-xs text-slate-500">
            Arus kas 7 hari terakhir, komposisi 4 pilar Kakeibo, dan insight otomatis tanpa double-counting transfer.
          </p>
        </div>

        {onNavigate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigate('finance')}
            className="h-8 gap-1.5 text-xs"
          >
            Buka Keuangan Kakeibo
            <ArrowRight size={13} />
          </Button>
        )}
      </div>

      {/* Top Financial KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-medium text-slate-500">Total Saldo Akun</p>
          <p className="mt-1 font-mono text-lg font-bold text-slate-900">
            {formatRp(totalBalance)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
            <TrendingUp size={12} /> Pemasukan
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-600">
            {formatRp(totalIncome)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
            <TrendingDown size={12} /> Pengeluaran Nyata
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-rose-600">
            {formatRp(totalExpense)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-1 text-[11px] font-medium text-indigo-600">
            <PiggyBank size={12} /> Saving Rate
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-indigo-600">
            {savingRate}%
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 7-Day Cashflow Bar Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Arus Kas 7 Hari Terakhir
              </h4>
              <p className="text-[11px] text-slate-500">
                {activeDay
                  ? `${activeDay.label}: Masuk ${formatCompactRp(activeDay.income)} • Keluar ${formatCompactRp(activeDay.expense)}`
                  : 'Pemasukan vs Pengeluaran'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Masuk
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" /> Keluar
              </span>
            </div>
          </div>

          <div className="mt-5 flex h-44 items-end justify-between gap-2 border-b border-slate-200 pb-2">
            {dailyData.map((day) => {
              const incH = Math.max(4, Math.round((day.income / maxDaily) * 140));
              const expH = Math.max(4, Math.round((day.expense / maxDaily) * 140));
              const isSelected = activeDay?.key === day.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  onMouseEnter={() => setHoveredDay(day.key)}
                  onFocus={() => setHoveredDay(day.key)}
                  className={`group flex flex-1 flex-col items-center gap-1.5 rounded-lg px-1 py-1 transition-colors ${
                    isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex h-36 items-end gap-1">
                    <div
                      style={{ height: `${day.income > 0 ? incH : 3}px` }}
                      className={`w-3 rounded-t-sm transition-all sm:w-4 ${
                        day.income > 0 ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                    <div
                      style={{ height: `${day.expense > 0 ? expH : 3}px` }}
                      className={`w-3 rounded-t-sm transition-all sm:w-4 ${
                        day.expense > 0 ? 'bg-rose-500' : 'bg-slate-200'
                      }`}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Pilar Kakeibo Donut + Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Distribusi 4 Pilar Kakeibo
            </h4>
            <p className="text-[11px] text-slate-500">
              Proporsi pengeluaran nyata per kategori
            </p>
          </div>

          <div className="my-4 flex flex-col items-center gap-5 sm:flex-row">
            <div
              style={{ background: donutGradient }}
              className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
            >
              <div className="flex h-22 w-22 flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
                <span className="text-[10px] text-slate-400">Total</span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {formatCompactRp(pillarBreakdown.total)}
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5">
              {pillarBreakdown.items.map((item) => (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{
                        width: `${item.pct}%`,
                        backgroundColor: item.color,
                      }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Insights Panel */}
      <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
        <div className="mb-2.5 flex items-center gap-2">
          <Lightbulb size={15} className="text-amber-500" />
          <span className="text-xs font-bold text-slate-900">
            Insight Otomatis Keuangan
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
          {insights.map((ins, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white p-3 text-xs text-slate-700"
            >
              <Badge
                className={
                  ins.tone === 'good'
                    ? 'shrink-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                    : ins.tone === 'warn'
                      ? 'shrink-0 bg-amber-100 text-amber-800 hover:bg-amber-100'
                      : 'shrink-0 bg-blue-100 text-blue-800 hover:bg-blue-100'
                }
              >
                {ins.tone === 'good' ? 'Sehat' : ins.tone === 'warn' ? 'Perhatian' : 'Info'}
              </Badge>
              <p className="leading-relaxed">{ins.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tagihan Rutin (Recurring Bills) Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CalendarClock size={16} className="text-indigo-600" />
              Tagihan Rutin Bulan Ini
            </h4>
            <p className="text-[11px] text-slate-500">
              {activeRecurrings.length === 0
                ? 'Belum ada tagihan rutin terdaftar'
                : `${unpaidRecurringCount} belum dibayar (${formatRp(unpaidRecurringTotal)}) dari ${activeRecurrings.length} tagihan aktif`}
            </p>
          </div>
          {onNavigate && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('finance')}
              className="h-7 text-xs text-indigo-600"
            >
              Kelola Tagihan →
            </Button>
          )}
        </div>

        {activeRecurrings.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
            Tambahkan tagihan rutin (listrik, internet, kos, langganan) di halaman Keuangan Kakeibo.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeRecurrings.map((bill) => (
              <div
                key={bill.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {bill.name}
                    </p>
                    <Badge
                      className={
                        bill.isPaidThisMonth
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                      }
                    >
                      {bill.isPaidThisMonth ? 'Lunas' : `Tgl ${bill.dueDay}`}
                    </Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                    {formatRp(bill.amount)}
                  </p>
                </div>

                {bill.isPaidThisMonth ? (
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={payRecurringMutation.isPending}
                    onClick={() => payRecurringMutation.mutate(bill.id)}
                    className="h-7 shrink-0 text-[11px]"
                  >
                    Bayar
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
