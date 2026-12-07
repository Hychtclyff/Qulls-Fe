'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DateRange } from 'react-day-picker';
import {
  ArrowLeftRight,
  Banknote,
  BarChart3,
  Calendar as CalendarIcon,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  Landmark,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  ScanSearch,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/common/components/public/ui/tooltip';
import { Calendar } from '@/common/components/public/ui/calendar';
import { CurrencyInput } from '@/common/components/public/ui/currency-input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/common/components/public/ui/dialog';
import { Input } from '@/common/components/public/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/common/components/public/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import { handleApiError } from '@/common/utils/error-handler';
import {
  financeApi,
  type AnalyzeInternalTransfersDTO,
  type FinanceAccountDTO,
  type FinanceTransactionDTO,
} from '../services/finance.service';
import {
  parseStatementCsv,
  type ParsedStatementRow,
} from '../utils/parseStatementCsv';
import { FinanceInsightsPanel } from './shared/financeInsightsPanel';

function toLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatRp(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const FinancePage = () => {
  const queryClient = useQueryClient();
  const [subTab, setSubTab] = useState<
    'transactions' | 'insights' | 'accounts' | 'recurring' | 'wishlist' | 'import'
  >('transactions');

  // Quick Smart Input
  const [quickText, setQuickText] = useState('');

  // Transaction Form
  const [editingTx, setEditingTx] = useState<FinanceTransactionDTO | null>(null);
  const [txType, setTxType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [txPillar, setTxPillar] = useState<string>('survival');
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(() => toLocalYmd(new Date()));
  const [txSourceId, setTxSourceId] = useState('');
  const [txDestId, setTxDestId] = useState('');

  // Transaction Table Filters, Sort & Pagination
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income' | 'transfer'>('all');
  const [filterAccountId, setFilterAccountId] = useState<string>('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [sortBy, setSortBy] = useState<
    'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
  >('date-desc');
  const [txPage, setTxPage] = useState(1);
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeInternalTransfersDTO | null>(null);
  const [detailTx, setDetailTx] = useState<FinanceTransactionDTO | null>(null);
  const [detailSourceId, setDetailSourceId] = useState('');
  const [detailDestId, setDetailDestId] = useState('');
  const [detailType, setDetailType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [importSourceLabel, setImportSourceLabel] = useState<
    'gopay' | 'bsi' | 'bank' | 'other'
  >('bsi');
  const [importAccountId, setImportAccountId] = useState('');
  const [importRows, setImportRows] = useState<ParsedStatementRow[]>([]);
  const [importParserMode, setImportParserMode] = useState<
    'csv' | 'heuristic' | 'gemini' | null
  >(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [parsingProgress, setParsingProgress] = useState<string>('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const TX_PAGE_SIZE = 10;

  // Account (Bank & E-Wallet) Form
  const [editingAcc, setEditingAcc] = useState<FinanceAccountDTO | null>(null);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<'bank' | 'ewallet' | 'cash'>('ewallet');
  const [accProvider, setAccProvider] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [accAliases, setAccAliases] = useState('');
  const [accBalance, setAccBalance] = useState('');
  const [accIncludeInAnalytics, setAccIncludeInAnalytics] = useState(true);

  // Recurring Form
  const [recName, setRecName] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recPillar, setRecPillar] = useState('survival');
  const [recDueDay, setRecDueDay] = useState('1');
  const [recAccountId, setRecAccountId] = useState('');

  // Wishlist Form
  const [wishName, setWishName] = useState('');
  const [wishPrice, setWishPrice] = useState('');
  const [wishPillar, setWishPillar] = useState('optional');

  const [emailDateRange, setEmailDateRange] = useState<DateRange | undefined>(
    () => {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - 7);
      return { from, to };
    },
  );

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
    queryClient.invalidateQueries({ queryKey: ['finance-accounts'] });
    queryClient.invalidateQueries({ queryKey: ['finance-transactions'] });
    queryClient.invalidateQueries({ queryKey: ['finance-wishlists'] });
    queryClient.invalidateQueries({ queryKey: ['finance-recurring'] });
  };

  const { data: summary } = useQuery({
    queryKey: ['finance-summary'],
    queryFn: financeApi.getSummary,
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ['finance-accounts'],
    queryFn: financeApi.listAccounts,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['finance-transactions'],
    queryFn: financeApi.listTransactions,
  });

  const { data: wishlists = [] } = useQuery({
    queryKey: ['finance-wishlists'],
    queryFn: financeApi.listWishlists,
  });

  const { data: recurrings = [] } = useQuery({
    queryKey: ['finance-recurring'],
    queryFn: financeApi.listRecurring,
  });

  const quickParseMutation = useMutation({
    mutationFn: financeApi.quickParse,
    onSuccess: (tx) => {
      invalidateAll();
      setQuickText('');
      toast.success(
        tx.isInternalTransfer
          ? 'Terdeteksi Transfer Internal (Netral — tidak dihitung pengeluaran ganda!)'
          : `Transaksi dicatat: ${tx.description}`,
      );
    },
    onError: () => toast.error('Gagal memproses kalimat transaksi'),
  });

  const analyzeInternalMutation = useMutation({
    mutationFn: financeApi.analyzeInternalTransfers,
    onSuccess: (res) => {
      invalidateAll();
      setAnalysisResult(res);
      if (res.convertedCount > 0) {
        toast.success(
          `Analisis ${res.scanned} transaksi: ${res.convertedCount} terdeteksi & diubah ke Transfer Internal Netral`,
        );
      } else if (res.potentialPairsCount > 0) {
        toast.info(
          `Analisis ${res.scanned} transaksi: ditemukan ${res.potentialPairsCount} pasang transaksi berpotensi transfer antar rekening sendiri`,
        );
      } else {
        toast.success(
          `Analisis ${res.scanned} transaksi selesai: tidak ada indikasi transfer ke rekening/e-wallet sendiri yang terlewat`,
        );
      }
    },
    onError: (err) => handleApiError(err, 'Gagal menganalisis transaksi database'),
  });

  const syncEmailMutation = useMutation({
    mutationFn: (range: DateRange | undefined) =>
      financeApi.syncEmail({
        sinceDate: range?.from ? toLocalYmd(range.from) : undefined,
        untilDate: range?.to
          ? toLocalYmd(range.to)
          : range?.from
            ? toLocalYmd(range.from)
            : undefined,
      }),
    onSuccess: (res) => {
      invalidateAll();
      toast.success(
        `Email diperiksa (${res.scanned} email bank/e-wallet): ${res.imported} transaksi baru tercatat (${res.internalTransfers} transfer internal)${res.aiUsed ? ' [AI Batch]' : ''}.`,
      );
    },
    onError: (err) =>
      handleApiError(
        err,
        'Gagal cek email. Pastikan Email Tracker (Gmail App Password) sudah aktif di Integrations & Sync.',
      ),
  });

  const resetTxForm = () => {
    setEditingTx(null);
    setTxType('expense');
    setTxPillar('survival');
    setTxAmount('');
    setTxDesc('');
    setTxDate(toLocalYmd(new Date()));
    setTxSourceId('');
    setTxDestId('');
  };

  const startEditTx = (tx: FinanceTransactionDTO) => {
    const resolvedType: 'expense' | 'income' | 'transfer' =
      tx.isInternalTransfer || tx.type === 'transfer'
        ? 'transfer'
        : tx.type === 'income'
          ? 'income'
          : 'expense';
    setEditingTx(tx);
    setTxType(resolvedType);
    setTxPillar(
      tx.pillar && tx.pillar !== 'neutral' && tx.pillar !== 'income'
        ? tx.pillar
        : 'survival',
    );
    setTxAmount(String(tx.amount));
    setTxDesc(tx.description);
    setTxDate(toLocalYmd(new Date(tx.transactionDate)));
    setTxSourceId(tx.sourceAccountId ? String(tx.sourceAccountId) : '');
    setTxDestId(tx.destAccountId ? String(tx.destAccountId) : '');
  };

  const createTxMutation = useMutation({
    mutationFn: financeApi.createTransaction,
    onSuccess: (tx) => {
      invalidateAll();
      resetTxForm();
      toast.success(
        tx.isInternalTransfer
          ? 'Transfer antar rekening sendiri dicatat sebagai Netral (anti double-expense)'
          : 'Transaksi berhasil dicatat',
      );
    },
    onError: () => toast.error('Gagal mencatat transaksi'),
  });

  const updateTxMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Parameters<typeof financeApi.updateTransaction>[1];
    }) => financeApi.updateTransaction(id, payload),
    onSuccess: () => {
      invalidateAll();
      resetTxForm();
      toast.success('Transaksi berhasil diperbarui & saldo disesuaikan');
    },
    onError: () => toast.error('Gagal memperbarui transaksi'),
  });

  const deleteTxMutation = useMutation({
    mutationFn: financeApi.deleteTransaction,
    onSuccess: (_res, deletedId) => {
      invalidateAll();
      if (editingTx?.id === deletedId) {
        resetTxForm();
      }
      toast.success('Transaksi dihapus & saldo disesuaikan');
    },
  });

  const resetTxMutation = useMutation({
    mutationFn: financeApi.resetTransactions,
    onSuccess: (res) => {
      invalidateAll();
      resetTxForm();
      setResetConfirmOpen(false);
      setTxPage(1);
      toast.success(
        `${res.deletedCount} riwayat transaksi berhasil direset & saldo dikembalikan`,
      );
    },
    onError: (err) => handleApiError(err, 'Gagal mereset riwayat transaksi'),
  });

  const resetAccForm = () => {
    setEditingAcc(null);
    setAccName('');
    setAccType('ewallet');
    setAccProvider('');
    setAccNumber('');
    setAccAliases('');
    setAccBalance('');
    setAccIncludeInAnalytics(true);
  };

  const startEditAcc = (acc: FinanceAccountDTO) => {
    setEditingAcc(acc);
    setAccType(
      acc.type === 'bank' || acc.type === 'ewallet' || acc.type === 'cash'
        ? acc.type
        : 'ewallet',
    );
    setAccName(acc.name);
    setAccProvider(acc.provider);
    setAccNumber(acc.accountNumber ?? '');
    setAccAliases(acc.aliases.join(', '));
    setAccBalance(String(acc.balance));
    setAccIncludeInAnalytics(acc.includeInAnalytics !== false);
  };

  const createAccMutation = useMutation({
    mutationFn: financeApi.createAccount,
    onSuccess: () => {
      invalidateAll();
      resetAccForm();
      toast.success('Rekening / E-Wallet tersimpan (alias otomatis aktif)');
    },
    onError: () => toast.error('Gagal menyimpan rekening'),
  });

  const updateAccMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Parameters<typeof financeApi.updateAccount>[1];
    }) => financeApi.updateAccount(id, payload),
    onSuccess: () => {
      invalidateAll();
      resetAccForm();
      toast.success('Rekening / E-Wallet berhasil diperbarui');
    },
    onError: () => toast.error('Gagal memperbarui rekening'),
  });

  const deleteAccMutation = useMutation({
    mutationFn: financeApi.deleteAccount,
    onSuccess: (_res, deletedId) => {
      invalidateAll();
      if (editingAcc?.id === deletedId) {
        resetAccForm();
      }
      toast.success('Rekening dihapus');
    },
  });

  const createRecMutation = useMutation({
    mutationFn: financeApi.createRecurring,
    onSuccess: () => {
      invalidateAll();
      setRecName('');
      setRecAmount('');
      toast.success('Tagihan rutin ditambahkan');
    },
  });

  const payRecMutation = useMutation({
    mutationFn: financeApi.payRecurring,
    onSuccess: () => {
      invalidateAll();
      toast.success('Tagihan ditandai lunas & saldo diperbarui');
    },
  });

  const deleteRecMutation = useMutation({
    mutationFn: financeApi.deleteRecurring,
    onSuccess: () => {
      invalidateAll();
      toast.success('Tagihan rutin dihapus');
    },
  });

  const createWishMutation = useMutation({
    mutationFn: financeApi.createWishlist,
    onSuccess: () => {
      invalidateAll();
      setWishName('');
      setWishPrice('');
      toast.success('Wishlist ditambahkan');
    },
  });

  const updateWishMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: 'pending' | 'approved' | 'cancelled';
    }) => financeApi.updateWishlist(id, { status }),
    onSuccess: invalidateAll,
  });

  const deleteWishMutation = useMutation({
    mutationFn: financeApi.deleteWishlist,
    onSuccess: invalidateAll,
  });

  const importStatementMutation = useMutation({
    mutationFn: financeApi.importStatement,
    onSuccess: (res) => {
      invalidateAll();
      setImportRows([]);
      setImportParserMode(null);
      setSubTab('transactions');
      const parts = [
        `${res.imported} transaksi baru`,
        `${res.internalTransfers} transfer internal`,
      ];
      if (res.pairedTopups > 0) {
        parts.push(`${res.pairedTopups} top-up dipasangkan ke BSI Pivot`);
      }
      if (res.skipped > 0) {
        parts.push(
          `${res.skipped} duplikat dilewati${
            res.crossSourceSkipped > 0
              ? ` (${res.crossSourceSkipped} sudah ada dari Email)`
              : ''
          }`,
        );
      }
      toast.success(`Import laporan selesai: ${parts.join(', ')}.`);
    },
    onError: (err) => handleApiError(err, 'Gagal mengimport laporan CSV/PDF'),
  });

  const openDetailModal = (tx: FinanceTransactionDTO) => {
    const resolvedType: 'expense' | 'income' | 'transfer' =
      tx.isInternalTransfer || tx.type === 'transfer'
        ? 'transfer'
        : tx.type === 'income'
          ? 'income'
          : 'expense';
    setDetailTx(tx);
    setDetailType(resolvedType);
    setDetailSourceId(tx.sourceAccountId ? String(tx.sourceAccountId) : '');
    setDetailDestId(tx.destAccountId ? String(tx.destAccountId) : '');
  };

  const handleSaveDetailReassign = () => {
    if (!detailTx) return;
    updateTxMutation.mutate(
      {
        id: detailTx.id,
        payload: {
          type: detailType,
          sourceAccountId: detailSourceId ? Number(detailSourceId) : null,
          destAccountId:
            detailType === 'transfer' && detailDestId ? Number(detailDestId) : null,
        },
      },
      {
        onSuccess: () => {
          setDetailTx(null);
        },
      },
    );
  };

  const handleConvertToRecurring = (tx: FinanceTransactionDTO) => {
    const day = new Date(tx.transactionDate).getDate() || 1;
    const pillar =
      tx.pillar &&
      ['survival', 'optional', 'culture', 'unexpected'].includes(tx.pillar)
        ? tx.pillar
        : 'survival';
    createRecMutation.mutate({
      name: tx.description.slice(0, 120),
      amount: tx.amount,
      pillar,
      dueDay: day,
      accountId: tx.sourceAccountId ?? null,
    });
  };

  const handleStatementFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setIsParsingPdf(true);
    const allRows: ParsedStatementRow[] = [];
    let lastMode: 'heuristic' | 'gemini' | 'csv' | null = null;
    let okCount = 0;
    const emptyFiles: string[] = [];

    try {
      for (let idx = 0; idx < files.length; idx += 1) {
        const file = files[idx]!;
        setParsingProgress(
          `Memproses file ${idx + 1}/${files.length}: ${file.name}...`,
        );

        const isPdf =
          file.type === 'application/pdf' ||
          file.name.toLowerCase().endsWith('.pdf');

        if (isPdf) {
          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = '';
          for (let i = 0; i < bytes.length; i += 1) {
            binary += String.fromCharCode(bytes[i]);
          }
          const fileBase64 = btoa(binary);
          const res = await financeApi.parseStatementPdf({
            fileBase64,
            sourceLabel: importSourceLabel,
          });
          if (res.rows.length === 0) {
            emptyFiles.push(file.name);
            continue;
          }
          allRows.push(...res.rows);
          lastMode = res.parserMode ?? 'heuristic';
          okCount += 1;
        } else {
          const text = await file.text();
          const parsed = parseStatementCsv(text);
          if (parsed.length === 0) {
            emptyFiles.push(file.name);
            continue;
          }
          allRows.push(...parsed);
          lastMode = 'csv';
          okCount += 1;
        }
      }

      if (allRows.length === 0) {
        toast.error(
          'Tidak ada baris transaksi terbaca dari file laporan yang dipilih.',
        );
        return;
      }

      setImportRows(allRows);
      setImportParserMode(lastMode);
      const modeLabel =
        lastMode === 'gemini'
          ? 'Gemini AI'
          : lastMode === 'csv'
            ? 'CSV'
            : 'Mapping Lokal';
      toast.success(
        `${allRows.length} baris transaksi terbaca dari ${okCount} file (${modeLabel})`,
      );
      if (emptyFiles.length > 0) {
        toast.warning(`Tidak ada transaksi terbaca di: ${emptyFiles.join(', ')}`);
      }
    } catch (err) {
      handleApiError(err, 'Gagal membaca file laporan');
    } finally {
      setIsParsingPdf(false);
      setParsingProgress('');
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    quickParseMutation.mutate(quickText.trim());
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(txAmount);
    if (!num || num <= 0 || !txDesc.trim()) {
      toast.error('Isi nominal dan keterangan transaksi');
      return;
    }
    const payload = {
      type: txType,
      pillar:
        txType === 'transfer'
          ? 'neutral'
          : txType === 'income'
            ? 'income'
            : txPillar,
      amount: num,
      description: txDesc.trim(),
      transactionDate: txDate ? new Date(`${txDate}T12:00:00`).toISOString() : undefined,
      sourceAccountId: txSourceId ? Number(txSourceId) : null,
      destAccountId: txType === 'transfer' && txDestId ? Number(txDestId) : null,
    };

    if (editingTx) {
      updateTxMutation.mutate({ id: editingTx.id, payload });
    } else {
      createTxMutation.mutate(payload);
    }
  };

  const filteredTransactions = transactions
    .filter((tx) => {
      const resolvedType =
        tx.isInternalTransfer || tx.type === 'transfer'
          ? 'transfer'
          : tx.type === 'income'
            ? 'income'
            : 'expense';
      if (filterType !== 'all' && resolvedType !== filterType) {
        return false;
      }
      if (filterAccountId !== 'all') {
        const targetAccId = Number(filterAccountId);
        if (
          tx.sourceAccountId !== targetAccId &&
          tx.destAccountId !== targetAccId
        ) {
          return false;
        }
      }
      const txYmd = toLocalYmd(new Date(tx.transactionDate));
      if (filterDateFrom && txYmd < filterDateFrom) return false;
      if (filterDateTo && txYmd > filterDateTo) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date-asc') {
        return (
          new Date(a.transactionDate).getTime() -
          new Date(b.transactionDate).getTime()
        );
      }
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return (
        new Date(b.transactionDate).getTime() -
        new Date(a.transactionDate).getTime()
      );
    });

  const totalTxPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / TX_PAGE_SIZE),
  );
  const currentTxPage = Math.min(txPage, totalTxPages);
  const paginatedTransactions = filteredTransactions.slice(
    (currentTxPage - 1) * TX_PAGE_SIZE,
    currentTxPage * TX_PAGE_SIZE,
  );
  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) return;
    const esc = (v: string | number | boolean | null | undefined) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = [
      'ID',
      'Tanggal',
      'Tipe',
      'Pilar',
      'Nominal',
      'Deskripsi',
      'Dari Akun',
      'Ke Akun',
      'Transfer Internal',
    ];
    const rows = filteredTransactions.map((tx) => {
      const resolvedType =
        tx.isInternalTransfer || tx.type === 'transfer' ? 'transfer' : tx.type;
      return [
        tx.id,
        toLocalYmd(new Date(tx.transactionDate)),
        resolvedType,
        tx.pillar,
        tx.amount,
        tx.description,
        tx.sourceAccount?.name ?? '',
        tx.destAccount?.name ?? '',
        tx.isInternalTransfer ? 'Ya' : 'Tidak',
      ]
        .map(esc)
        .join(',');
    });
    const csv = `\uFEFF${[header.join(','), ...rows].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-export-${toLocalYmd(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${filteredTransactions.length} transaksi diexport ke CSV`);
  };

  const handleExportAnalysisMarkdown = () => {
    if (filteredTransactions.length === 0) return;
    let totalIncome = 0;
    let totalExpense = 0;
    let totalTransfer = 0;
    const pillarTotals: Record<string, number> = {};

    for (const tx of filteredTransactions) {
      if (tx.isInternalTransfer || tx.type === 'transfer') {
        totalTransfer += tx.amount;
      } else if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
        pillarTotals[tx.pillar] = (pillarTotals[tx.pillar] ?? 0) + tx.amount;
      }
    }

    const selectedAccLabel =
      filterAccountId === 'all'
        ? 'Semua Rekening'
        : (accounts.find((a) => String(a.id) === filterAccountId)?.name ??
          filterAccountId);

    const lines: string[] = [
      `# Export Analisa Keuangan (${toLocalYmd(new Date())})`,
      '',
      `- **Filter Rekening**: ${selectedAccLabel}`,
      `- **Filter Tipe**: ${filterType}`,
      `- **Rentang Tanggal**: ${filterDateFrom || '-'} s/d ${filterDateTo || '-'}`,
      `- **Jumlah Transaksi**: ${filteredTransactions.length}`,
      `- **Total Pemasukan**: ${formatRp(totalIncome)}`,
      `- **Total Pengeluaran**: ${formatRp(totalExpense)}`,
      `- **Total Transfer Internal**: ${formatRp(totalTransfer)}`,
      `- **Net Cashflow**: ${formatRp(totalIncome - totalExpense)}`,
      '',
      '## Pengeluaran per Pilar Kakeibo',
      ...Object.entries(pillarTotals).map(
        ([pillar, amt]) => `- **${pillar}**: ${formatRp(amt)}`,
      ),
      '',
      '## Saldo Rekening Saat Ini',
      ...accounts.map(
        (acc) => `- **${acc.name}** (${acc.provider} / ${acc.type}): ${formatRp(acc.balance)}`,
      ),
      '',
      '## Daftar Transaksi',
      '| ID | Tanggal | Tipe | Pilar | Nominal | Alur Akun | Deskripsi |',
      '| --- | --- | --- | --- | ---: | --- | --- |',
      ...filteredTransactions.map((tx) => {
        const resolvedType =
          tx.isInternalTransfer || tx.type === 'transfer' ? 'transfer' : tx.type;
        const fromName = tx.sourceAccount?.name ?? '-';
        const toName = tx.destAccount?.name ?? '-';
        const flow =
          resolvedType === 'transfer'
            ? `${fromName} → ${toName}`
            : resolvedType === 'income'
              ? `→ ${toName}`
              : `${fromName} →`;
        const safeDesc = tx.description.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
        return `| ${tx.id} | ${toLocalYmd(new Date(tx.transactionDate))} | ${resolvedType} | ${tx.pillar} | ${formatRp(tx.amount)} | ${flow} | ${safeDesc} |`;
      }),
      '',
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/markdown;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-analisa-${toLocalYmd(new Date())}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(
      `${filteredTransactions.length} transaksi diexport ke Markdown untuk analisa`,
    );
  };

  const hasActiveTxFilter =
    filterType !== 'all' ||
    filterAccountId !== 'all' ||
    Boolean(filterDateFrom) ||
    Boolean(filterDateTo);

  const getAccountStats = (accId: number) => {
    let txCount = 0;
    let inflow = 0;
    let outflow = 0;
    for (const tx of transactions) {
      const isIn = tx.destAccountId === accId;
      const isOut = tx.sourceAccountId === accId;
      if (isIn || isOut) txCount += 1;
      if (isIn) inflow += tx.amount;
      if (isOut) outflow += tx.amount;
    }
    return { txCount, inflow, outflow };
  };

  const selectedFilterAccount =
    filterAccountId === 'all'
      ? null
      : (accounts.find((a) => String(a.id) === filterAccountId) ?? null);

  const applyAccountPreset = (preset: {
    type: 'bank' | 'ewallet';
    provider: string;
    aliases: string[];
  }) => {
    setAccType(preset.type);
    setAccProvider(preset.provider);
    if (!accName.trim()) {
      setAccName(`${preset.provider} Pribadi`);
    }
    const existing = accAliases
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    setAccAliases(Array.from(new Set([...existing, ...preset.aliases])).join(', '));
  };

  const handleAccSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim() || !accProvider.trim()) return;
    const payload = {
      name: accName.trim(),
      type: accType,
      provider: accProvider.trim(),
      accountNumber: accNumber.trim() || null,
      aliases: accAliases
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      balance: Number(accBalance) || 0,
      includeInAnalytics: accIncludeInAnalytics,
    };
    if (editingAcc) {
      updateAccMutation.mutate({ id: editingAcc.id, payload });
    } else {
      createAccMutation.mutate(payload);
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="space-y-6">
      {/* Kakeibo Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Saldo (Bank + E-Wallet)</span>
            <Wallet size={16} className="text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatRp(summary?.totalBalance ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {accounts.length} rekening & e-wallet terhubung
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Pemasukan</span>
            <TrendingUp size={16} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {formatRp(summary?.totalIncome ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Tidak termasuk transfer internal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pengeluaran Nyata (Kakeibo)</span>
            <TrendingDown size={16} className="text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-600">
            {formatRp(summary?.totalExpense ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Anti-double counting aktif
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Transfer Internal (Netral)</span>
            <ArrowLeftRight size={16} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-blue-600">
            {formatRp(summary?.totalInternalTransfer ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Topup e-wallet / pindah rekening sendiri
          </p>
        </div>
      </div>

      {/* 4 Pilar Kakeibo + Smart Quick Input */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Proporsi 4 Pilar Kakeibo
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { key: 'survival', label: 'Survival (Pokok)', color: 'text-blue-600' },
                { key: 'optional', label: 'Optional (Keinginan)', color: 'text-amber-600' },
                { key: 'culture', label: 'Culture (Edukasi/AI)', color: 'text-indigo-600' },
                { key: 'unexpected', label: 'Unexpected (Darurat)', color: 'text-rose-600' },
              ] as const
            ).map((p) => (
              <div
                key={p.key}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <p className="text-[11px] font-medium text-slate-500">{p.label}</p>
                <p className={`mt-1 font-mono text-sm font-bold ${p.color}`}>
                  {formatRp(summary?.pillars?.[p.key] ?? 0)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleQuickSubmit}
          className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/50 p-5 shadow-xs lg:col-span-7"
        >
          <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Sparkles size={15} className="text-indigo-600" />
              Smart Quick Input (Otomasi Rekening & Anti-Double)
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="Pilih rentang tanggal email"
                    className="h-8 justify-start gap-1.5 bg-white text-left text-xs font-normal text-slate-700"
                  >
                    <CalendarIcon size={13} className="text-indigo-600" />
                    {emailDateRange?.from ? (
                      emailDateRange.to ? (
                        <>
                          {formatShortDate(emailDateRange.from)} –{' '}
                          {formatShortDate(emailDateRange.to)}
                        </>
                      ) : (
                        formatShortDate(emailDateRange.from)
                      )
                    ) : (
                      <span>Pilih rentang tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="range"
                    selected={emailDateRange}
                    onSelect={setEmailDateRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={syncEmailMutation.isPending}
                onClick={() => syncEmailMutation.mutate(emailDateRange)}
                className="h-8 gap-1.5 bg-white text-xs text-emerald-700 hover:bg-emerald-50"
              >
                {syncEmailMutation.isPending ? (
                  <RefreshCw size={13} className="animate-spin" />
                ) : (
                  <Mail size={13} />
                )}
                {syncEmailMutation.isPending ? 'Mengecek Email...' : 'Cek Email Transaksi'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={analyzeInternalMutation.isPending}
                onClick={() => analyzeInternalMutation.mutate()}
                className="h-8 gap-1.5 bg-white text-xs text-blue-700 hover:bg-blue-50"
              >
                {analyzeInternalMutation.isPending ? (
                  <RefreshCw size={13} className="animate-spin" />
                ) : (
                  <ScanSearch size={13} />
                )}
                {analyzeInternalMutation.isPending
                  ? 'Menganalisis DB...'
                  : 'Analisis DB (Transfer Sendiri)'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setSubTab('import');
                }}
                className="h-8 gap-1.5 bg-white text-xs text-indigo-700 hover:bg-indigo-50"
              >
                <FileSpreadsheet size={13} />
                Import Laporan (CSV/PDF)
              </Button>
            </div>
          </div>
            <p className="mt-1 text-xs text-slate-500">
              Ketik kalimat bebas—sistem otomatis mendeteksi nominal, pilar Kakeibo, serta transfer antar rekening/e-wallet Anda agar tidak dihitung pengeluaran ganda.
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Input
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder='Contoh: "Topup GoPay 200rb dari BCA" atau "Kopi 25rb optional pakai GoPay"'
              className="bg-white text-xs"
            />
            <Button
              type="submit"
              disabled={quickParseMutation.isPending}
              className="shrink-0 bg-indigo-600 hover:bg-indigo-700"
            >
              {quickParseMutation.isPending ? 'Memproses...' : 'Catat Otomatis'}
            </Button>
          </div>
        </form>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {(
          [
            { id: 'transactions', label: 'Transaksi & Transfer', icon: Banknote },
            { id: 'insights', label: 'Analitik & Insight', icon: BarChart3 },
            { id: 'accounts', label: `Rekening & E-Wallet (${accounts.length})`, icon: Landmark },
            { id: 'recurring', label: `Tagihan Rutin (${recurrings.length})`, icon: CalendarClock },
            { id: 'wishlist', label: `Wishlist (${wishlists.length})`, icon: ShoppingBag },
            { id: 'import', label: `Import Laporan (${importRows.length})`, icon: FileSpreadsheet },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === item.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <item.icon size={14} />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Transactions & Smart Transfer */}
      {subTab === 'transactions' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleTxSubmit}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {editingTx ? `Edit Transaksi #${editingTx.id}` : 'Catat Transaksi'}
              </h3>
              {editingTx && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetTxForm}
                  className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900"
                >
                  <X size={13} className="mr-1" />
                  Batal
                </Button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'expense', label: 'Keluar' },
                  { id: 'income', label: 'Masuk' },
                  { id: 'transfer', label: 'Transfer' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTxType(t.id)}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                    txType === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {txType === 'expense' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Pilar Kakeibo</label>
                <Select value={txPillar} onValueChange={setTxPillar}>
                  <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                    <SelectValue placeholder="Pilih pilar Kakeibo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="survival">Survival (Kebutuhan Pokok)</SelectItem>
                    <SelectItem value="optional">Optional (Keinginan)</SelectItem>
                    <SelectItem value="culture">Culture (Pengembangan Diri)</SelectItem>
                    <SelectItem value="unexpected">Unexpected (Darurat)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Nominal (Rp)</label>
              <CurrencyInput
                value={txAmount}
                onChange={setTxAmount}
                placeholder="50.000"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Tanggal</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 w-full justify-start gap-2 border-slate-200 bg-white px-3 text-left text-xs font-normal text-slate-700"
                  >
                    <CalendarIcon size={13} className="text-slate-400" />
                    {txDate
                      ? formatShortDate(new Date(`${txDate}T12:00:00`))
                      : 'Pilih tanggal'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={txDate ? new Date(`${txDate}T12:00:00`) : undefined}
                    onSelect={(date) => {
                      if (date) setTxDate(toLocalYmd(date));
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Keterangan</label>
              <Input
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder={
                  txType === 'transfer'
                    ? 'Topup GoPay dari BCA'
                    : 'Makan siang / Gaji / dll.'
                }
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                {txType === 'income' ? 'Masuk ke Rekening/E-Wallet' : 'Dari Rekening/E-Wallet'}
              </label>
              <Select
                value={txSourceId || '__none__'}
                onValueChange={(v) => setTxSourceId(v === '__none__' ? '' : v)}
              >
                <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                  <SelectValue placeholder="-- Pilih Akun --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">-- Pilih Akun --</SelectItem>
                  {accounts.map((acc) => (
                    <SelectItem key={acc.id} value={String(acc.id)}>
                      {acc.name} ({acc.provider}) — {formatRp(acc.balance)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {txType === 'transfer' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Tujuan Rekening / E-Wallet Sendiri
                </label>
                <Select
                  value={txDestId || '__none__'}
                  onValueChange={(v) => setTxDestId(v === '__none__' ? '' : v)}
                >
                  <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                    <SelectValue placeholder="-- Pilih Akun Tujuan --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">-- Pilih Akun Tujuan --</SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={String(acc.id)}>
                        {acc.name} ({acc.provider})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Button
              type="submit"
              disabled={createTxMutation.isPending || updateTxMutation.isPending}
              className="w-full bg-indigo-600 hover:bg-indigo-700"
            >
              {editingTx ? (
                <CheckCircle2 size={14} className="mr-1.5" />
              ) : (
                <Plus size={14} className="mr-1.5" />
              )}
              {editingTx ? 'Simpan Perubahan' : 'Simpan Transaksi'}
            </Button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {analysisResult && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-blue-900">
                    Hasil Analisis DB ({analysisResult.scanned} transaksi diperiksa):{' '}
                    {analysisResult.convertedCount} dikonversi otomatis,{' '}
                    {analysisResult.potentialPairsCount} indikasi pasangan nominal sama
                  </p>
                  <button
                    type="button"
                    onClick={() => setAnalysisResult(null)}
                    className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                    aria-label="Tutup hasil analisis"
                  >
                    <X size={14} />
                  </button>
                </div>
                {analysisResult.converted.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-blue-800">
                    {analysisResult.converted.map((c) => (
                      <li key={c.id}>
                        <span className="font-semibold">{c.description}</span> ({formatRp(c.amount)}): {c.fromAccount} → {c.toAccount}
                      </li>
                    ))}
                  </ul>
                )}
                {analysisResult.potentialPairs.length > 0 && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[11px] text-amber-800">
                    {analysisResult.potentialPairs.map((p) => (
                      <li key={`${p.expenseId}-${p.incomeId}`}>
                        Indikasi pasangan {formatRp(p.amount)}: #{p.expenseId} ({p.expenseDesc}) ↔ #{p.incomeId} ({p.incomeDesc})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {/* Per-Account Quick Switcher */}
            {accounts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFilterAccountId('all');
                    setTxPage(1);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    filterAccountId === 'all'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-800 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold">Semua Rekening</div>
                  <div className="font-mono text-[10px] text-slate-500">
                    {transactions.length} transaksi
                  </div>
                </button>
                {accounts.map((acc) => {
                  const stats = getAccountStats(acc.id);
                  const active = filterAccountId === String(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setFilterAccountId(active ? 'all' : String(acc.id));
                        setTxPage(1);
                      }}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-900 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span>{acc.name}</span>
                        <span className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] uppercase text-slate-500">
                          {acc.provider}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px]">
                        <span className="font-semibold text-slate-800">
                          {formatRp(acc.balance)}
                        </span>
                        <span className="text-slate-400">
                          • {stats.txCount} tx
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Selected Account Detail Summary */}
            {selectedFilterAccount &&
              (() => {
                const stats = getAccountStats(selectedFilterAccount.id);
                return (
                  <div className="grid grid-cols-2 gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs sm:grid-cols-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-indigo-600">
                        {selectedFilterAccount.name} ({selectedFilterAccount.provider})
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                        {formatRp(selectedFilterAccount.balance)}
                      </p>
                      <p className="text-[10px] text-slate-500">Saldo saat ini</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-emerald-700">
                        Total Masuk
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-emerald-700">
                        +{formatRp(stats.inflow)}
                      </p>
                      <p className="text-[10px] text-slate-500">Income &amp; transfer masuk</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-rose-700">
                        Total Keluar
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-rose-700">
                        -{formatRp(stats.outflow)}
                      </p>
                      <p className="text-[10px] text-slate-500">Expense &amp; transfer keluar</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-600">
                        Total Transaksi
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                        {stats.txCount}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {selectedFilterAccount.accountNumber || 'Tanpa no. rek'}
                      </p>
                    </div>
                  </div>
                );
              })()}

            {/* Filter Bar: Rekening, Tipe & Tanggal */}
            <div className="flex flex-wrap items-end gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <div className="min-w-[165px] flex-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">
                  Filter Rekening
                </label>
                <Select
                  value={filterAccountId}
                  onValueChange={(v) => {
                    setFilterAccountId(v);
                    setTxPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 w-full border-slate-200 bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Rekening</SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={String(acc.id)}>
                        {acc.name} ({acc.provider})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[150px] flex-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">
                  Filter Tipe
                </label>
                <Select
                  value={filterType}
                  onValueChange={(v) => {
                    setFilterType(v as 'all' | 'expense' | 'income' | 'transfer');
                    setTxPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 w-full border-slate-200 bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="expense">Pengeluaran (Keluar)</SelectItem>
                    <SelectItem value="income">Pemasukan (Masuk)</SelectItem>
                    <SelectItem value="transfer">Transfer Internal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[155px] space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">
                  Urutkan
                </label>
                <Select
                  value={sortBy}
                  onValueChange={(v) => {
                    setSortBy(
                      v as 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc',
                    );
                    setTxPage(1);
                  }}
                >
                  <SelectTrigger className="h-8 w-full border-slate-200 bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date-desc">Tanggal Terbaru</SelectItem>
                    <SelectItem value="date-asc">Tanggal Terlama</SelectItem>
                    <SelectItem value="amount-desc">Nominal Terbesar</SelectItem>
                    <SelectItem value="amount-asc">Nominal Terkecil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[220px] flex-1 space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">
                  Rentang Tanggal
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-8 w-full justify-start gap-1.5 border-slate-200 bg-white px-2.5 text-left text-xs font-normal text-slate-700"
                    >
                      <CalendarIcon size={13} className="text-indigo-600" />
                      {filterDateFrom && filterDateTo
                        ? `${formatShortDate(new Date(`${filterDateFrom}T12:00:00`))} – ${formatShortDate(new Date(`${filterDateTo}T12:00:00`))}`
                        : filterDateFrom
                          ? `Mulai ${formatShortDate(new Date(`${filterDateFrom}T12:00:00`))}`
                          : 'Semua Tanggal'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      mode="range"
                      selected={
                        filterDateFrom
                          ? {
                              from: new Date(`${filterDateFrom}T12:00:00`),
                              to: filterDateTo
                                ? new Date(`${filterDateTo}T12:00:00`)
                                : undefined,
                            }
                          : undefined
                      }
                      onSelect={(range) => {
                        setFilterDateFrom(
                          range?.from ? toLocalYmd(range.from) : '',
                        );
                        setFilterDateTo(range?.to ? toLocalYmd(range.to) : '');
                        setTxPage(1);
                      }}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {hasActiveTxFilter && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilterType('all');
                    setFilterAccountId('all');
                    setFilterDateFrom('');
                    setFilterDateTo('');
                    setTxPage(1);
                  }}
                  className="h-8 text-xs"
                >
                  <X size={12} className="mr-1" />
                  Reset Filter
                </Button>
              )}
              {filteredTransactions.length > 0 && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportCsv}
                    className="h-8 text-xs"
                  >
                    <Download size={12} className="mr-1" />
                    Export CSV
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportAnalysisMarkdown}
                    className="h-8 text-xs"
                  >
                    <Download size={12} className="mr-1" />
                    Export Analisa (.md)
                  </Button>
                </>
              )}
              {transactions.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setResetConfirmOpen(true)}
                  className="h-8 border-rose-200 bg-rose-50/60 text-xs text-rose-600 hover:bg-rose-100 hover:text-rose-700"
                >
                  <Trash2 size={12} className="mr-1" />
                  Reset Transaksi
                </Button>
              )}
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-400">
                {transactions.length === 0
                  ? 'Belum ada transaksi. Mulai catat atau gunakan Smart Quick Input di atas.'
                  : 'Tidak ada transaksi yang cocok dengan filter tanggal/tipe.'}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="max-h-[480px] overflow-x-auto overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Keterangan &amp; Akun</th>
                        <th className="px-4 py-3">Pilar / Tipe</th>
                        <th className="px-4 py-3 text-right">Nominal</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedTransactions.map((tx) => (
                        <tr
                          key={tx.id}
                          className={`hover:bg-slate-50/70 ${
                            editingTx?.id === tx.id ? 'bg-indigo-50/50' : ''
                          }`}
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-500">
                            {new Date(tx.transactionDate).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {tx.description}
                            </p>
                            {(tx.sourceAccount || tx.destAccount) && (
                              <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                                {tx.sourceAccount ? `Dari: ${tx.sourceAccount.name}` : ''}
                                {tx.destAccount ? ` → Ke: ${tx.destAccount.name}` : ''}
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {tx.isInternalTransfer ? (
                              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                                Transfer Netral
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px] uppercase"
                              >
                                {tx.pillar}
                              </Badge>
                            )}
                          </td>
                          <td
                            className={`whitespace-nowrap px-4 py-3 text-right font-mono font-bold ${
                              tx.isInternalTransfer
                                ? 'text-blue-600'
                                : tx.type === 'income'
                                  ? 'text-emerald-600'
                                  : 'text-rose-600'
                            }`}
                          >
                            {tx.type === 'income'
                              ? '+'
                              : tx.isInternalTransfer
                                ? '⇄ '
                                : '-'}
                            {formatRp(tx.amount)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-0.5">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openDetailModal(tx)}
                                    className="h-7 px-1.5 text-slate-600 hover:bg-slate-100"
                                  >
                                    <Eye size={13} />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Detail &amp; Ubah Rekening</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleConvertToRecurring(tx)}
                                    className="h-7 px-1.5 text-amber-600 hover:bg-amber-50"
                                  >
                                    <CalendarClock size={13} />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Jadikan Tagihan Rutin</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => startEditTx(tx)}
                                    className="h-7 px-1.5 text-indigo-600 hover:bg-indigo-50"
                                  >
                                    <Pencil size={13} />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit Transaksi</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => deleteTxMutation.mutate(tx.id)}
                                    className="h-7 px-1.5 text-red-500 hover:bg-red-50"
                                  >
                                    <Trash2 size={13} />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Hapus Transaksi</TooltipContent>
                              </Tooltip>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
                  <span>
                    Menampilkan{' '}
                    <span className="font-semibold text-slate-900">
                      {(currentTxPage - 1) * TX_PAGE_SIZE + 1}
                    </span>
                    –
                    <span className="font-semibold text-slate-900">
                      {Math.min(
                        currentTxPage * TX_PAGE_SIZE,
                        filteredTransactions.length,
                      )}
                    </span>{' '}
                    dari{' '}
                    <span className="font-semibold text-slate-900">
                      {filteredTransactions.length}
                    </span>{' '}
                    transaksi
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentTxPage <= 1}
                      onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                      className="h-7 px-2 text-xs"
                    >
                      <ChevronLeft size={13} />
                    </Button>
                    <span className="px-2 font-mono text-[11px] font-semibold">
                      {currentTxPage} / {totalTxPages}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={currentTxPage >= totalTxPages}
                      onClick={() =>
                        setTxPage((p) => Math.min(totalTxPages, p + 1))
                      }
                      className="h-7 px-2 text-xs"
                    >
                      <ChevronRight size={13} />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Analitik & Insight Harian */}
      {subTab === 'insights' && (
        <FinanceInsightsPanel
          transactions={transactions}
          accounts={accounts}
          totalBalance={summary?.totalBalance ?? 0}
        />
      )}

      {/* Tab 3: Owned Bank Accounts & E-Wallets */}
      {subTab === 'accounts' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAccSubmit}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {editingAcc
                  ? `Edit: ${editingAcc.name}`
                  : 'Tambah Rekening / E-Wallet'}
              </h3>
              {editingAcc && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetAccForm}
                  className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900"
                >
                  <X size={13} className="mr-1" />
                  Batal
                </Button>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-500">
                Preset Otomatis (klik untuk isi cepat)
              </p>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { type: 'ewallet', provider: 'GoPay', aliases: ['gopay', 'go-pay', 'gopay customer'] },
                    { type: 'ewallet', provider: 'DANA', aliases: ['dana', 'saldo dana'] },
                    { type: 'ewallet', provider: 'OVO', aliases: ['ovo', 'ovo cash'] },
                    { type: 'ewallet', provider: 'ShopeePay', aliases: ['shopeepay', 'shopee pay', 'spay'] },
                    { type: 'bank', provider: 'BCA', aliases: ['bca', 'bank bca', 'mbca'] },
                    { type: 'bank', provider: 'Mandiri', aliases: ['mandiri', 'bank mandiri', 'livin'] },
                    { type: 'bank', provider: 'BRI', aliases: ['bri', 'bank bri', 'brimo'] },
                    { type: 'bank', provider: 'BNI', aliases: ['bni', 'bank bni', 'wondr'] },
                    { type: 'bank', provider: 'SeaBank', aliases: ['seabank', 'sea bank'] },
                    { type: 'bank', provider: 'Jago', aliases: ['jago', 'bank jago'] },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.provider}
                    type="button"
                    onClick={() =>
                      applyAccountPreset({
                        type: preset.type,
                        provider: preset.provider,
                        aliases: [...preset.aliases],
                      })
                    }
                    className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {preset.provider}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Tipe</label>
              <Select
                value={accType}
                onValueChange={(v) => setAccType(v as 'bank' | 'ewallet' | 'cash')}
              >
                <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                  <SelectValue placeholder="Pilih tipe akun" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ewallet">E-Wallet (GoPay, OVO, DANA, ShopeePay)</SelectItem>
                  <SelectItem value="bank">Bank (BCA, Mandiri, BRI, BNI, Jago)</SelectItem>
                  <SelectItem value="cash">Tunai / Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Nama Label Akun</label>
              <Input
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                placeholder="Misal: GoPay Utama / BCA Pribadi"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Provider</label>
              <Input
                value={accProvider}
                onChange={(e) => setAccProvider(e.target.value)}
                placeholder="GoPay / BCA / Mandiri / DANA"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">No. Rekening / No. HP</label>
              <Input
                value={accNumber}
                onChange={(e) => setAccNumber(e.target.value)}
                placeholder="0812xxx / 1234567890"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Alias Otomasi (pisahkan koma)
              </label>
              <Input
                value={accAliases}
                onChange={(e) => setAccAliases(e.target.value)}
                placeholder="gopay, go-pay, gopay utama"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Saldo Awal (Rp)</label>
              <CurrencyInput
                value={accBalance}
                onChange={setAccBalance}
                placeholder="0"
              />
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <input
                type="checkbox"
                checked={accIncludeInAnalytics}
                onChange={(e) => setAccIncludeInAnalytics(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <span className="block font-semibold text-slate-800">
                  Sertakan dalam Perhitungan Laporan &amp; Analitik
                </span>
                <span className="block text-[11px] text-slate-500">
                  Matikan untuk rekening titipan/transit (misalnya BSI-HNI) agar saldo &amp; mutasinya tidak membesarkan angka laporan pribadi.
                </span>
              </span>
            </label>
            <Button
              type="submit"
              disabled={createAccMutation.isPending || updateAccMutation.isPending}
              className="w-full bg-indigo-600 hover:bg-indigo-700"
            >
              {editingAcc ? (
                <CheckCircle2 size={14} className="mr-1.5" />
              ) : (
                <Plus size={14} className="mr-1.5" />
              )}
              {editingAcc ? 'Simpan Perubahan' : 'Simpan Akun'}
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs ${
                  editingAcc?.id === acc.id
                    ? 'border-indigo-400 ring-1 ring-indigo-200'
                    : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[10px] uppercase">
                          {acc.type} • {acc.provider}
                        </Badge>
                        {acc.includeInAnalytics === false && (
                          <Badge
                            variant="outline"
                            className="border-amber-200 bg-amber-50 text-[10px] text-amber-700"
                          >
                            Dikecualikan dari Laporan
                          </Badge>
                        )}
                      </div>
                      <h4 className="mt-2 text-base font-bold text-slate-900">
                        {acc.name}
                      </h4>
                      {acc.accountNumber && (
                        <p className="font-mono text-xs text-slate-400">
                          {acc.accountNumber}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => startEditAcc(acc)}
                            className="text-indigo-600 hover:bg-indigo-50"
                          >
                            <Pencil size={14} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit Akun</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteAccMutation.mutate(acc.id)}
                            className="text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Hapus Akun</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {acc.aliases.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {acc.aliases.map((al) => (
                        <span
                          key={al}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
                        >
                          {al}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {(() => {
                  const stats = getAccountStats(acc.id);
                  return (
                    <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
                      <div className="flex items-baseline justify-between">
                        <p className="font-mono text-lg font-extrabold text-slate-900">
                          {formatRp(acc.balance)}
                        </p>
                        <span className="font-mono text-[11px] text-slate-500">
                          {stats.txCount} transaksi
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-emerald-700">
                          +{formatRp(stats.inflow)}
                        </span>
                        <span className="font-mono text-rose-600">
                          -{formatRp(stats.outflow)}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateAccMutation.mutate({
                            id: acc.id,
                            payload: {
                              includeInAnalytics:
                                acc.includeInAnalytics === false,
                            },
                          })
                        }
                        className="h-7 w-full text-[11px]"
                      >
                        {acc.includeInAnalytics === false
                          ? 'Sertakan dalam Laporan'
                          : 'Kecualikan dari Laporan'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFilterAccountId(String(acc.id));
                          setTxPage(1);
                          setSubTab('transactions');
                        }}
                        className="h-8 w-full text-xs"
                      >
                        <Eye size={12} className="mr-1.5" />
                        Lihat Detail Transaksi
                      </Button>
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Recurring Bills */}
      {subTab === 'recurring' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!recName.trim() || !recAmount) return;
              createRecMutation.mutate({
                name: recName.trim(),
                amount: Number(recAmount),
                pillar: recPillar,
                dueDay: Number(recDueDay) || 1,
                accountId: recAccountId ? Number(recAccountId) : null,
              });
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Tambah Tagihan Rutin</h3>
            <Input
              value={recName}
              onChange={(e) => setRecName(e.target.value)}
              placeholder="Nama tagihan (Kos, Internet, AI)"
              required
            />
            <CurrencyInput
              value={recAmount}
              onChange={setRecAmount}
              placeholder="Nominal (Rp)"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Select value={recPillar} onValueChange={setRecPillar}>
                <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                  <SelectValue placeholder="Pilar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="survival">Survival</SelectItem>
                  <SelectItem value="optional">Optional</SelectItem>
                  <SelectItem value="culture">Culture</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                min={1}
                max={31}
                value={recDueDay}
                onChange={(e) => setRecDueDay(e.target.value)}
                placeholder="Tgl (1-31)"
              />
            </div>
            <Select
              value={recAccountId || '__none__'}
              onValueChange={(v) => setRecAccountId(v === '__none__' ? '' : v)}
            >
              <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                <SelectValue placeholder="-- Akun Pembayaran --" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">-- Akun Pembayaran --</SelectItem>
                {accounts.map((acc) => (
                  <SelectItem key={acc.id} value={String(acc.id)}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
              Simpan Tagihan
            </Button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {recurrings.map((bill) => (
              <div
                key={bill.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{bill.name}</h4>
                  <p className="font-mono text-xs text-slate-500">
                    Jatuh tempo tgl {bill.dueDay} • {bill.pillar} • {formatRp(bill.amount)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => payRecMutation.mutate(bill.id)}
                    className="bg-emerald-600 text-xs hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={13} className="mr-1" />
                    Bayar Sekarang
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteRecMutation.mutate(bill.id)}
                    className="text-red-500"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Wishlist */}
      {subTab === 'wishlist' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!wishName.trim() || !wishPrice) return;
              createWishMutation.mutate({
                itemName: wishName.trim(),
                estimatedPrice: Number(wishPrice),
                pillar: wishPillar,
              });
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
          >
            <h3 className="text-sm font-bold text-slate-900">Tambah Wishlist Kakeibo</h3>
            <Input
              value={wishName}
              onChange={(e) => setWishName(e.target.value)}
              placeholder="Nama barang / rencana beli"
              required
            />
            <CurrencyInput
              value={wishPrice}
              onChange={setWishPrice}
              placeholder="Estimasi harga (Rp)"
              required
            />
            <Select value={wishPillar} onValueChange={setWishPillar}>
              <SelectTrigger className="h-9 w-full border-slate-200 bg-white text-xs">
                <SelectValue placeholder="Pilar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="optional">Optional</SelectItem>
                <SelectItem value="culture">Culture</SelectItem>
                <SelectItem value="survival">Survival</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
              Tambah Wishlist
            </Button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {wishlists.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{item.itemName}</h4>
                  <p className="font-mono text-xs text-slate-500">
                    {formatRp(item.estimatedPrice)} • {item.pillar} • Status: {item.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateWishMutation.mutate({ id: item.id, status: 'approved' })
                    }
                    className="text-xs text-emerald-600"
                  >
                    Approve
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteWishMutation.mutate(item.id)}
                    className="text-red-500"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Full-Width Import Laporan Mutasi (CSV / PDF E-Statement) */}
      {subTab === 'import' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <FileSpreadsheet size={18} className="text-indigo-600" />
                  Import Laporan Mutasi (GoPay / BSI / Bank CSV &amp; PDF e-Statement)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload file CSV atau PDF e-Statement. Anda dapat meninjau, mengubah tipe/rekening tiap baris, atau menghapus baris sebelum disimpan.
                </p>
              </div>
              {importParserMode && (
                <Badge className="bg-indigo-100 font-mono text-[11px] text-indigo-800 hover:bg-indigo-100">
                  {importParserMode === 'gemini'
                    ? 'Ekstraksi Gemini AI'
                    : importParserMode === 'heuristic'
                      ? 'Mapping PDF Lokal (0 Token AI)'
                      : 'Parser CSV Lokal'}
                </Badge>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Sumber Laporan
                </label>
                <Select
                  value={importSourceLabel}
                  onValueChange={(v) =>
                    setImportSourceLabel(v as 'gopay' | 'bsi' | 'bank' | 'other')
                  }
                >
                  <SelectTrigger className="h-9 w-full bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bsi">Bank BSI</SelectItem>
                    <SelectItem value="gopay">GoPay</SelectItem>
                    <SelectItem value="bank">Bank Lainnya</SelectItem>
                    <SelectItem value="other">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Rekening / E-Wallet (Default / Fallback)
                </label>
                <Select
                  value={importAccountId || '__auto__'}
                  onValueChange={(v) =>
                    setImportAccountId(v === '__auto__' ? '' : v)
                  }
                >
                  <SelectTrigger className="h-9 w-full bg-white text-xs">
                    <SelectValue placeholder="Deteksi Otomatis Multi-Rekening" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__auto__">
                      Deteksi Otomatis Multi-Rekening
                    </SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={String(acc.id)}>
                        {acc.name} ({acc.provider})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Pilih File (Bisa Banyak CSV / PDF Sekaligus)
                </label>
                <Input
                  type="file"
                  multiple
                  accept=".csv,.pdf,text/csv,application/pdf"
                  disabled={isParsingPdf}
                  onChange={(e) => void handleStatementFile(e)}
                  className="cursor-pointer bg-white text-xs"
                />
              </div>
            </div>

            {isParsingPdf && (
              <p className="mt-3 text-xs font-medium text-indigo-600">
                {parsingProgress || 'Mengekstrak mutasi dari PDF e-Statement...'}
              </p>
            )}
          </div>

          {importRows.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <span className="text-xs font-bold text-slate-800">
                  Pratinjau Lengkap ({importRows.length} transaksi terbaca)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setImportRows([]);
                      setImportParserMode(null);
                    }}
                    className="h-8 text-xs"
                  >
                    Bersihkan
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={
                      importStatementMutation.isPending ||
                      importRows.length === 0 ||
                      (!importAccountId && importRows.every((r) => !r.accountId))
                    }
                    onClick={() =>
                      importStatementMutation.mutate({
                        accountId: importAccountId ? Number(importAccountId) : null,
                        sourceLabel: importSourceLabel,
                        rows: importRows,
                      })
                    }
                    className="h-8 bg-indigo-600 text-xs hover:bg-indigo-700"
                  >
                    <Upload size={13} className="mr-1.5" />
                    {importStatementMutation.isPending
                      ? 'Mengimport...'
                      : `Import ${importRows.length} Transaksi`}
                  </Button>
                </div>
              </div>

              <div className="max-h-[460px] overflow-x-auto overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">#</th>
                      <th className="px-4 py-2.5">Tanggal</th>
                      <th className="px-4 py-2.5">Keterangan</th>
                      <th className="px-4 py-2.5">Tipe</th>
                      <th className="px-4 py-2.5">Rekening</th>
                      <th className="px-4 py-2.5 text-right">Nominal</th>
                      <th className="px-4 py-2.5 text-right">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importRows.map((row, idx) => (
                      <tr key={`${row.date}-${row.amount}-${idx}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2 font-mono text-[11px] text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 font-mono text-slate-600">
                          {row.date}
                        </td>
                        <td className="max-w-md px-4 py-2">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="truncate font-medium text-slate-900">
                                {row.description}
                              </p>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-sm break-words">
                              {row.description}
                            </TooltipContent>
                          </Tooltip>
                        </td>
                        <td className="px-4 py-2">
                          <Select
                            value={row.type}
                            onValueChange={(v) =>
                              setImportRows((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        type: v as 'income' | 'expense' | 'transfer',
                                      }
                                    : item,
                                ),
                              )
                            }
                          >
                            <SelectTrigger className="h-7 w-28 bg-white text-[11px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="expense">Keluar</SelectItem>
                              <SelectItem value="income">Masuk</SelectItem>
                              <SelectItem value="transfer">Transfer</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-4 py-2">
                          <Select
                            value={row.accountId ? String(row.accountId) : '__default__'}
                            onValueChange={(v) => {
                              const accId = v === '__default__' ? null : Number(v);
                              const accName =
                                accounts.find((a) => a.id === accId)?.name ?? null;
                              setImportRows((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, accountId: accId, accountName: accName }
                                    : item,
                                ),
                              );
                            }}
                          >
                            <SelectTrigger className="h-7 w-40 bg-white text-[11px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__default__">Default</SelectItem>
                              {accounts.map((acc) => (
                                <SelectItem key={acc.id} value={String(acc.id)}>
                                  {acc.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td
                          className={`whitespace-nowrap px-4 py-2 text-right font-mono font-bold ${
                            row.type === 'income'
                              ? 'text-emerald-600'
                              : row.type === 'transfer'
                                ? 'text-blue-600'
                                : 'text-rose-600'
                          }`}
                        >
                          {row.type === 'income' ? '+' : row.type === 'transfer' ? '⇄ ' : '-'}
                          {formatRp(row.amount)}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setImportRows((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="h-7 px-1.5 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dialog Detail Transaksi & Ubah Rekening Tujuan */}
      <Dialog open={Boolean(detailTx)} onOpenChange={(open) => !open && setDetailTx(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              Detail Transaksi #{detailTx?.id}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Lihat rincian lengkap transaksi serta sesuaikan rekening sumber/tujuan atau ubah menjadi pengeluaran.
            </DialogDescription>
          </DialogHeader>
          {detailTx && (
            <div className="space-y-3 text-xs">
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Waktu</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {new Date(detailTx.transactionDate).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Nominal</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatRp(detailTx.amount)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Pilar</span>
                  <span className="font-mono uppercase text-slate-800">
                    {detailTx.pillar}
                  </span>
                </div>
                <div className="pt-1">
                  <span className="text-slate-500">Keterangan</span>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {detailTx.description}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Tipe Transaksi</label>
                <Select
                  value={detailType}
                  onValueChange={(v) =>
                    setDetailType(v as 'expense' | 'income' | 'transfer')
                  }
                >
                  <SelectTrigger className="h-9 w-full bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Pengeluaran (Keluar)</SelectItem>
                    <SelectItem value="income">Pemasukan (Masuk)</SelectItem>
                    <SelectItem value="transfer">Transfer Internal (Netral)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">
                  {detailType === 'income' ? 'Masuk ke Rekening' : 'Dari Rekening'}
                </label>
                <Select
                  value={detailSourceId || '__none__'}
                  onValueChange={(v) =>
                    setDetailSourceId(v === '__none__' ? '' : v)
                  }
                >
                  <SelectTrigger className="h-9 w-full bg-white text-xs">
                    <SelectValue placeholder="-- Pilih Rekening --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">-- Tidak Ada --</SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={String(acc.id)}>
                        {acc.name} ({acc.provider})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {detailType === 'transfer' && (
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Ke Rekening Tujuan (Jadikan Rekening Lainnya)
                  </label>
                  <Select
                    value={detailDestId || '__none__'}
                    onValueChange={(v) =>
                      setDetailDestId(v === '__none__' ? '' : v)
                    }
                  >
                    <SelectTrigger className="h-9 w-full bg-white text-xs">
                      <SelectValue placeholder="-- Pilih Rekening Tujuan --" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">-- Tidak Ada --</SelectItem>
                      {accounts.map((acc) => (
                        <SelectItem key={acc.id} value={String(acc.id)}>
                          {acc.name} ({acc.provider})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleConvertToRecurring(detailTx);
                    setDetailTx(null);
                  }}
                >
                  <CalendarClock size={13} className="mr-1.5 text-amber-600" />
                  Jadikan Tagihan Rutin
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={updateTxMutation.isPending}
                  onClick={handleSaveDetailReassign}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  Simpan Penyesuaian
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Reset Semua Transaksi */}
      <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base text-rose-600">
              Reset Semua Riwayat Transaksi?
            </DialogTitle>
            <DialogDescription className="text-xs">
              Tindakan ini akan menghapus seluruh {transactions.length} riwayat transaksi dan mengembalikan saldo setiap rekening/e-wallet ke kondisi sebelum transaksi tercatat.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResetConfirmOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={resetTxMutation.isPending}
              onClick={() => resetTxMutation.mutate()}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              <Trash2 size={13} className="mr-1.5" />
              {resetTxMutation.isPending ? 'Mereset...' : 'Ya, Reset Semua'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </TooltipProvider>
  );
};
