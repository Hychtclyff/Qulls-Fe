import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface FinanceAccountDTO {
  id: number;
  name: string;
  type: 'bank' | 'ewallet' | 'cash' | string;
  provider: string;
  accountNumber: string | null;
  aliases: string[];
  balance: number;
  isDefault: boolean;
  includeInAnalytics: boolean;
}

export interface FinanceTransactionDTO {
  id: number;
  type: 'income' | 'expense' | 'transfer' | string;
  pillar: string;
  amount: number;
  description: string;
  transactionDate: string;
  sourceAccountId: number | null;
  destAccountId: number | null;
  isInternalTransfer: boolean;
  sourceAccount?: { id: number; name: string; type: string; provider: string } | null;
  destAccount?: { id: number; name: string; type: string; provider: string } | null;
}

export interface FinanceSummaryDTO {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  totalInternalTransfer: number;
  netCashflow: number;
  pillars: Record<string, number>;
  accountsCount: number;
  transactionsCount: number;
}

export interface FinanceWishlistDTO {
  id: number;
  itemName: string;
  estimatedPrice: number;
  pillar: string;
  status: string;
}

export interface FinanceRecurringDTO {
  id: number;
  name: string;
  amount: number;
  pillar: string;
  dueDay: number;
  accountId: number | null;
  lastPaidAt: string | null;
  isActive: boolean;
  account?: { id: number; name: string; provider: string } | null;
}

export interface AnalyzeInternalTransfersDTO {
  scanned: number;
  convertedCount: number;
  converted: {
    id: number;
    description: string;
    amount: number;
    fromAccount: string;
    toAccount: string;
  }[];
  potentialPairsCount: number;
  potentialPairs: {
    expenseId: number;
    incomeId: number;
    amount: number;
    expenseDesc: string;
    incomeDesc: string;
  }[];
}

export const financeApi = {
  getSummary: async (): Promise<FinanceSummaryDTO> => {
    const res = await apiClient.get<{ data: FinanceSummaryDTO }>(
      `${API_ENDPOINT.FINANCE}/summary`,
    );
    return res.data.data;
  },

  listAccounts: async (): Promise<FinanceAccountDTO[]> => {
    const res = await apiClient.get<{ data: FinanceAccountDTO[] }>(
      `${API_ENDPOINT.FINANCE}/accounts`,
    );
    return res.data.data;
  },

  createAccount: async (payload: {
    name: string;
    type: 'bank' | 'ewallet' | 'cash';
    provider: string;
    accountNumber?: string | null;
    aliases?: string[];
    balance?: number;
    isDefault?: boolean;
    includeInAnalytics?: boolean;
  }): Promise<FinanceAccountDTO> => {
    const res = await apiClient.post<{ data: FinanceAccountDTO }>(
      `${API_ENDPOINT.FINANCE}/accounts`,
      payload,
    );
    return res.data.data;
  },

  updateAccount: async (
    id: number,
    payload: {
      name?: string;
      type?: 'bank' | 'ewallet' | 'cash';
      provider?: string;
      accountNumber?: string | null;
      aliases?: string[];
      balance?: number;
      isDefault?: boolean;
      includeInAnalytics?: boolean;
    },
  ): Promise<FinanceAccountDTO> => {
    const res = await apiClient.patch<{ data: FinanceAccountDTO }>(
      `${API_ENDPOINT.FINANCE}/accounts/${id}`,
      payload,
    );
    return res.data.data;
  },

  deleteAccount: async (id: number): Promise<{ id: number }> => {
    const res = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.FINANCE}/accounts/${id}`,
    );
    return res.data.data;
  },

  listTransactions: async (): Promise<FinanceTransactionDTO[]> => {
    const res = await apiClient.get<{ data: FinanceTransactionDTO[] }>(
      `${API_ENDPOINT.FINANCE}/transactions`,
    );
    return res.data.data;
  },

  createTransaction: async (payload: {
    type: 'income' | 'expense' | 'transfer';
    pillar: string;
    amount: number;
    description: string;
    transactionDate?: string;
    sourceAccountId?: number | null;
    destAccountId?: number | null;
  }): Promise<FinanceTransactionDTO> => {
    const res = await apiClient.post<{ data: FinanceTransactionDTO }>(
      `${API_ENDPOINT.FINANCE}/transactions`,
      payload,
    );
    return res.data.data;
  },

  updateTransaction: async (
    id: number,
    payload: {
      type?: 'income' | 'expense' | 'transfer';
      pillar?: string;
      amount?: number;
      description?: string;
      transactionDate?: string;
      sourceAccountId?: number | null;
      destAccountId?: number | null;
    },
  ): Promise<FinanceTransactionDTO> => {
    const res = await apiClient.patch<{ data: FinanceTransactionDTO }>(
      `${API_ENDPOINT.FINANCE}/transactions/${id}`,
      payload,
    );
    return res.data.data;
  },

  quickParse: async (text: string): Promise<FinanceTransactionDTO> => {
    const res = await apiClient.post<{ data: FinanceTransactionDTO }>(
      `${API_ENDPOINT.FINANCE}/transactions/quick-parse`,
      { text },
    );
    return res.data.data;
  },

  analyzeInternalTransfers: async (): Promise<AnalyzeInternalTransfersDTO> => {
    const res = await apiClient.post<{ data: AnalyzeInternalTransfersDTO }>(
      `${API_ENDPOINT.FINANCE}/transactions/analyze-internal`,
    );
    return res.data.data;
  },

  importStatement: async (payload: {
    accountId?: number | null;
    sourceLabel: 'gopay' | 'bsi' | 'bank' | 'other';
    rows: {
      date: string;
      description: string;
      amount: number;
      type: 'income' | 'expense' | 'transfer';
      externalRef?: string | null;
      accountId?: number | null;
      pillar?: string;
    }[];
  }): Promise<{
    totalRows: number;
    imported: number;
    skipped: number;
    internalTransfers: number;
    pairedTopups: number;
    crossSourceSkipped: number;
  }> => {
    const res = await apiClient.post<{
      data: {
        totalRows: number;
        imported: number;
        skipped: number;
        internalTransfers: number;
        pairedTopups: number;
        crossSourceSkipped: number;
      };
    }>(`${API_ENDPOINT.FINANCE}/transactions/import-statement`, payload);
    return res.data.data;
  },

  parseStatementPdf: async (payload: {
    fileBase64: string;
    sourceLabel: 'gopay' | 'bsi' | 'bank' | 'other';
  }): Promise<{
    rows: {
      date: string;
      description: string;
      amount: number;
      type: 'income' | 'expense' | 'transfer';
      externalRef?: string | null;
      accountId?: number | null;
      accountName?: string | null;
    }[];
    extractedChars: number;
    parserMode?: 'heuristic' | 'gemini';
  }> => {
    const res = await apiClient.post<{
      data: {
        rows: {
          date: string;
          description: string;
          amount: number;
          type: 'income' | 'expense' | 'transfer';
          accountId?: number | null;
          accountName?: string | null;
        }[];
        extractedChars: number;
        parserMode?: 'heuristic' | 'gemini';
      };
    }>(`${API_ENDPOINT.FINANCE}/transactions/parse-statement-pdf`, payload);
    return res.data.data;
  },

  deleteTransaction: async (id: number): Promise<{ id: number }> => {
    const res = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.FINANCE}/transactions/${id}`,
    );
    return res.data.data;
  },

  resetTransactions: async (): Promise<{ deletedCount: number }> => {
    const res = await apiClient.delete<{ data: { deletedCount: number } }>(
      `${API_ENDPOINT.FINANCE}/transactions`,
    );
    return res.data.data;
  },

  listWishlists: async (): Promise<FinanceWishlistDTO[]> => {
    const res = await apiClient.get<{ data: FinanceWishlistDTO[] }>(
      `${API_ENDPOINT.FINANCE}/wishlists`,
    );
    return res.data.data;
  },

  createWishlist: async (payload: {
    itemName: string;
    estimatedPrice: number;
    pillar: string;
  }): Promise<FinanceWishlistDTO> => {
    const res = await apiClient.post<{ data: FinanceWishlistDTO }>(
      `${API_ENDPOINT.FINANCE}/wishlists`,
      payload,
    );
    return res.data.data;
  },

  updateWishlist: async (
    id: number,
    payload: { status: 'pending' | 'approved' | 'cancelled' },
  ): Promise<FinanceWishlistDTO> => {
    const res = await apiClient.patch<{ data: FinanceWishlistDTO }>(
      `${API_ENDPOINT.FINANCE}/wishlists/${id}`,
      payload,
    );
    return res.data.data;
  },

  deleteWishlist: async (id: number): Promise<{ id: number }> => {
    const res = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.FINANCE}/wishlists/${id}`,
    );
    return res.data.data;
  },

  listRecurring: async (): Promise<FinanceRecurringDTO[]> => {
    const res = await apiClient.get<{ data: FinanceRecurringDTO[] }>(
      `${API_ENDPOINT.FINANCE}/recurring`,
    );
    return res.data.data;
  },

  createRecurring: async (payload: {
    name: string;
    amount: number;
    pillar: string;
    dueDay: number;
    accountId?: number | null;
  }): Promise<FinanceRecurringDTO> => {
    const res = await apiClient.post<{ data: FinanceRecurringDTO }>(
      `${API_ENDPOINT.FINANCE}/recurring`,
      payload,
    );
    return res.data.data;
  },

  payRecurring: async (id: number): Promise<FinanceTransactionDTO> => {
    const res = await apiClient.post<{ data: FinanceTransactionDTO }>(
      `${API_ENDPOINT.FINANCE}/recurring/${id}/pay`,
    );
    return res.data.data;
  },

  deleteRecurring: async (id: number): Promise<{ id: number }> => {
    const res = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.FINANCE}/recurring/${id}`,
    );
    return res.data.data;
  },

  syncEmail: async (payload?: {
    sinceDate?: string;
    untilDate?: string;
  }): Promise<{
    scanned: number;
    imported: number;
    skipped: number;
    internalTransfers: number;
    aiUsed?: boolean;
  }> => {
    const res = await apiClient.post<{
      data: {
        scanned: number;
        imported: number;
        skipped: number;
        internalTransfers: number;
        aiUsed?: boolean;
      };
    }>(`${API_ENDPOINT.FINANCE}/sync-email`, payload ?? {});
    return res.data.data;
  },
};
