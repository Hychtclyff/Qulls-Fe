import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface ScheduleDTO {
  id: number;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSchedulePayload {
  title: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  category?: string;
}

export type UpdateSchedulePayload = Partial<CreateSchedulePayload>;

export const schedulesApi = {
  getAll: async (): Promise<ScheduleDTO[]> => {
    const response = await apiClient.get<{ data: ScheduleDTO[] }>(API_ENDPOINT.SCHEDULES);
    return response.data.data;
  },

  create: async (payload: CreateSchedulePayload): Promise<ScheduleDTO> => {
    const response = await apiClient.post<{ data: ScheduleDTO }>(
      API_ENDPOINT.SCHEDULES,
      payload,
    );
    return response.data.data;
  },

  update: async (id: number, payload: UpdateSchedulePayload): Promise<ScheduleDTO> => {
    const response = await apiClient.patch<{ data: ScheduleDTO }>(
      `${API_ENDPOINT.SCHEDULES}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<ScheduleDTO> => {
    const response = await apiClient.delete<{ data: ScheduleDTO }>(
      `${API_ENDPOINT.SCHEDULES}/${id}`,
    );
    return response.data.data;
  },

  syncGoogle: async (): Promise<{ fetched: number; created: number; updated: number }> => {
    const response = await apiClient.post<{
      data: { fetched: number; created: number; updated: number };
    }>(`${API_ENDPOINT.SCHEDULES}/sync-google`);
    return response.data.data;
  },
};
