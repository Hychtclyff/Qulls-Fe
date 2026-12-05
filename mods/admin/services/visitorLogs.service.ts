import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface VisitorLogDTO {
  id: number;
  ipAddress: string | null;
  userAgent: string | null;
  device: string;
  browser: string | null;
  os: string | null;
  path: string;
  referrer: string | null;
  locale: string | null;
  createdAt: string;
}

export interface VisitorLogsResponse {
  items: VisitorLogDTO[];
  summary: {
    totalVisits: number;
    uniqueVisitors: number;
    todayVisits: number;
    desktopCount: number;
    mobileCount: number;
    topPaths: { path: string; count: number }[];
  };
}

export const visitorLogsApi = {
  track: async (payload: {
    path?: string;
    referrer?: string | null;
    locale?: string | null;
  }): Promise<void> => {
    await apiClient.post(`${API_ENDPOINT.VISITOR_LOGS}/track`, payload);
  },

  list: async (params?: {
    device?: string;
    limit?: number;
  }): Promise<VisitorLogsResponse> => {
    const response = await apiClient.get<{ data: VisitorLogsResponse }>(
      API_ENDPOINT.VISITOR_LOGS,
      { params },
    );
    return response.data.data;
  },

  clear: async (): Promise<{ deletedCount: number }> => {
    const response = await apiClient.delete<{ data: { deletedCount: number } }>(
      API_ENDPOINT.VISITOR_LOGS,
    );
    return response.data.data;
  },
};
