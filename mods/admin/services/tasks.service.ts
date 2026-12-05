import { API_ENDPOINT, apiClient } from '@/lib/api';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskDTO {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export const tasksApi = {
  getAll: async (): Promise<TaskDTO[]> => {
    const response = await apiClient.get<{ data: TaskDTO[] }>(API_ENDPOINT.TASKS);
    return response.data.data;
  },

  create: async (payload: CreateTaskPayload): Promise<TaskDTO> => {
    const response = await apiClient.post<{ data: TaskDTO }>(API_ENDPOINT.TASKS, payload);
    return response.data.data;
  },

  update: async (id: number, payload: UpdateTaskPayload): Promise<TaskDTO> => {
    const response = await apiClient.patch<{ data: TaskDTO }>(
      `${API_ENDPOINT.TASKS}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<TaskDTO> => {
    const response = await apiClient.delete<{ data: TaskDTO }>(`${API_ENDPOINT.TASKS}/${id}`);
    return response.data.data;
  },

  syncOdoo: async (): Promise<{ fetched: number; created: number; updated: number }> => {
    const response = await apiClient.post<{
      data: { fetched: number; created: number; updated: number };
    }>(`${API_ENDPOINT.TASKS}/sync-odoo`);
    return response.data.data;
  },
};
