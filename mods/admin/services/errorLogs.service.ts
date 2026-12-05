import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface ErrorLogDTO {
  id: number;
  source: string;
  level: string;
  statusCode: number | null;
  method: string | null;
  path: string | null;
  message: string;
  stack: string | null;
  context: string | null;
  resolved: boolean;
  createdAt: string;
}

export interface ErrorLogsResponse {
  items: ErrorLogDTO[];
  summary: {
    total: number;
    unresolved: number;
    backend: number;
    frontend: number;
    integration: number;
  };
}

export const errorLogsApi = {
  list: async (params?: {
    source?: string;
    level?: string;
    resolved?: string;
    limit?: number;
  }): Promise<ErrorLogsResponse> => {
    const response = await apiClient.get<{ data: ErrorLogsResponse }>(
      API_ENDPOINT.ERROR_LOGS,
      { params },
    );
    return response.data.data;
  },

  reportClientError: async (payload: {
    source?: 'frontend' | 'integration' | 'upload';
    level?: 'error' | 'warn' | 'critical';
    statusCode?: number | null;
    method?: string | null;
    path?: string | null;
    message: string;
    stack?: string | null;
    context?: string | null;
  }): Promise<void> => {
    await apiClient.post(`${API_ENDPOINT.ERROR_LOGS}/client`, payload);
  },

  setResolved: async (id: number, resolved: boolean): Promise<ErrorLogDTO> => {
    const response = await apiClient.patch<{ data: ErrorLogDTO }>(
      `${API_ENDPOINT.ERROR_LOGS}/${id}/resolve`,
      { resolved },
    );
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${API_ENDPOINT.ERROR_LOGS}/${id}`);
  },

  clear: async (onlyResolved: boolean): Promise<{ deletedCount: number }> => {
    const response = await apiClient.delete<{ data: { deletedCount: number } }>(
      API_ENDPOINT.ERROR_LOGS,
      { params: { onlyResolved: onlyResolved ? 'true' : 'false' } },
    );
    return response.data.data;
  },
};
