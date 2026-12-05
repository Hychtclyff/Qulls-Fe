import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface ContactMessageDTO {
  id: number;
  name: string;
  email: string;
  message: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export const contactApi = {
  send: async (payload: {
    name: string;
    email: string;
    message: string;
  }): Promise<ContactMessageDTO> => {
    const response = await apiClient.post<{ data: ContactMessageDTO }>(
      API_ENDPOINT.CONTACT,
      payload,
    );
    return response.data.data;
  },

  getAll: async (): Promise<ContactMessageDTO[]> => {
    const response = await apiClient.get<{ data: ContactMessageDTO[] }>(
      API_ENDPOINT.CONTACT,
    );
    return response.data.data;
  },

  update: async (
    id: number,
    payload: {
      status?: 'unread' | 'read' | 'replied' | 'archived';
      adminNote?: string | null;
    },
  ): Promise<ContactMessageDTO> => {
    const response = await apiClient.patch<{ data: ContactMessageDTO }>(
      `${API_ENDPOINT.CONTACT}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<{ id: number }> => {
    const response = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.CONTACT}/${id}`,
    );
    return response.data.data;
  },
};
