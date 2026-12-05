import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface IntegrationSettingDTO {
  id: number;
  provider: string;
  isEnabled: boolean;
  baseUrl: string | null;
  username: string | null;
  database: string | null;
  hasApiKey: boolean;
  apiKeyPreview: string | null;
  lastSyncedAt: string | null;
  updatedAt: string;
}

export interface OdooTestResult {
  connected: boolean;
  serverVersion?: string;
  message: string;
}

export interface GeminiTestResult {
  connected: boolean;
  model?: string;
  message: string;
}

export interface DiscordTestResult {
  connected: boolean;
  message: string;
}

export interface GoogleCalendarTestResult {
  connected: boolean;
  eventCount?: number;
  message: string;
}

export const integrationsApi = {
  getAll: async (): Promise<IntegrationSettingDTO[]> => {
    const response = await apiClient.get<{ data: IntegrationSettingDTO[] }>(
      API_ENDPOINT.INTEGRATIONS,
    );
    return response.data.data;
  },

  upsert: async (
    provider: 'github' | 'odoo' | 'gitlab' | 'uploadthing' | 'email' | 'gemini' | 'discord' | 'google_calendar',
    payload: {
      isEnabled?: boolean;
      baseUrl?: string | null;
      username?: string | null;
      database?: string | null;
      apiKey?: string | null;
    },
  ): Promise<IntegrationSettingDTO> => {
    const response = await apiClient.put<{ data: IntegrationSettingDTO }>(
      `${API_ENDPOINT.INTEGRATIONS}/${provider}`,
      payload,
    );
    return response.data.data;
  },

  testOdoo: async (): Promise<OdooTestResult> => {
    const response = await apiClient.post<{ data: OdooTestResult }>(
      `${API_ENDPOINT.INTEGRATIONS}/odoo/test`,
    );
    return response.data.data;
  },

  testGemini: async (): Promise<GeminiTestResult> => {
    const response = await apiClient.post<{ data: GeminiTestResult }>(
      `${API_ENDPOINT.INTEGRATIONS}/gemini/test`,
    );
    return response.data.data;
  },

  testDiscord: async (): Promise<DiscordTestResult> => {
    const response = await apiClient.post<{ data: DiscordTestResult }>(
      `${API_ENDPOINT.INTEGRATIONS}/discord/test`,
    );
    return response.data.data;
  },

  testGoogleCalendar: async (): Promise<GoogleCalendarTestResult> => {
    const response = await apiClient.post<{ data: GoogleCalendarTestResult }>(
      `${API_ENDPOINT.INTEGRATIONS}/google_calendar/test`,
    );
    return response.data.data;
  },
};
