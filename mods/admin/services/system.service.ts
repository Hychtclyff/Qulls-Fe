import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface SystemHealthDTO {
  backend: {
    status: 'healthy' | 'degraded';
    nodeVersion: string;
    nodeEnv: string;
    uptimeSeconds: number;
    memoryRssMb: number;
    memoryHeapMb: number;
    timestamp: string;
  };
  database: {
    status: 'healthy' | 'unhealthy';
    latencyMs: number;
    message: string;
    counts: {
      projects: number;
      tasks: number;
      schedules: number;
      financeTransactions: number;
      errorLogsUnresolved: number;
      visitorLogs: number;
    };
  };
  cache: {
    mode: 'redis' | 'memory';
    redisConfigured: boolean;
    redisConnected: boolean;
    hits: number;
    misses: number;
    memoryKeys: number;
  };
  cronJobs: {
    id: string;
    name: string;
    intervalMinutes: number;
    lastRunAt: string | null;
    lastStatus: 'idle' | 'ok' | 'skipped' | 'error';
    lastMessage: string;
  }[];
}

export interface SystemConfigDTO {
  runtime: {
    port: number;
    nodeEnv: string;
    frontendOrigin: string;
    adminUsername: string;
    githubUsername: string;
    hasDatabaseUrl: boolean;
    hasJwtSecret: boolean;
    hasEncryptionKey: boolean;
    hasGithubToken: boolean;
  };
  integrations: {
    provider: string;
    isEnabled: boolean;
    baseUrl: string | null;
    username: string | null;
    database: string | null;
    hasApiKey: boolean;
    apiKeyPreview: string | null;
    lastSyncedAt: string | null;
  }[];
  envTemplate: string;
}

export interface MigrationResultDTO {
  ok: boolean;
  durationMs: number;
  output: string;
}

export interface ExportedIntegrationConfigItem {
  provider: string;
  isEnabled?: boolean;
  baseUrl?: string | null;
  username?: string | null;
  database?: string | null;
  apiKey?: string | null;
}

export interface ExportedConfigDTO {
  version: number;
  exportedAt: string;
  includesSecrets: boolean;
  integrations: ExportedIntegrationConfigItem[];
}

export interface ImportConfigPayload {
  version?: number;
  integrations: ExportedIntegrationConfigItem[];
}

export interface ImportConfigResultDTO {
  importedCount: number;
  providers: string[];
}

export const systemApi = {
  getHealth: async (): Promise<{ health: SystemHealthDTO; rttMs: number }> => {
    const start = performance.now();
    const res = await apiClient.get<{ data: SystemHealthDTO }>(
      `${API_ENDPOINT.SYSTEM}/health`,
    );
    const rttMs = Math.round(performance.now() - start);
    return { health: res.data.data, rttMs };
  },

  getConfig: async (): Promise<SystemConfigDTO> => {
    const res = await apiClient.get<{ data: SystemConfigDTO }>(
      `${API_ENDPOINT.SYSTEM}/config`,
    );
    return res.data.data;
  },

  exportConfig: async (includeSecrets: boolean): Promise<ExportedConfigDTO> => {
    const res = await apiClient.get<{ data: ExportedConfigDTO }>(
      `${API_ENDPOINT.SYSTEM}/config/export`,
      { params: { includeSecrets: String(includeSecrets) } },
    );
    return res.data.data;
  },

  importConfig: async (
    payload: ImportConfigPayload,
  ): Promise<ImportConfigResultDTO> => {
    const res = await apiClient.post<{ data: ImportConfigResultDTO }>(
      `${API_ENDPOINT.SYSTEM}/config/import`,
      payload,
    );
    return res.data.data;
  },

  triggerMigration: async (): Promise<MigrationResultDTO> => {
    const res = await apiClient.post<{ data: MigrationResultDTO }>(
      `${API_ENDPOINT.SYSTEM}/migrate`,
    );
    return res.data.data;
  },

  clearCache: async (): Promise<SystemHealthDTO['cache']> => {
    const res = await apiClient.post<{ data: SystemHealthDTO['cache'] }>(
      `${API_ENDPOINT.SYSTEM}/cache/clear`,
    );
    return res.data.data;
  },

  runCronJob: async (id: string) => {
    const res = await apiClient.post<{
      data: SystemHealthDTO['cronJobs'][number];
    }>(`${API_ENDPOINT.SYSTEM}/cron/${id}/run`);
    return res.data.data;
  },
};
