import { ApiSuccessResponse } from '@/common/types/api';
import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface AdminUser {
  username: string;
  role: string;
}

export interface LoginResponseData {
  token: string;
  user: AdminUser;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<LoginResponseData> => {
    const response = await apiClient.post<ApiSuccessResponse<LoginResponseData>>(
      API_ENDPOINT.AUTH_LOGIN,
      payload,
    );
    return response.data.data;
  },

  verifySession: async (): Promise<AdminUser> => {
    const response = await apiClient.get<ApiSuccessResponse<AdminUser>>(
      API_ENDPOINT.AUTH_ME,
    );
    return response.data.data;
  },
};
