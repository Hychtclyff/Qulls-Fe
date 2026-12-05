import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface ExperienceDTO {
  id: number;
  company: string;
  roleId: string;
  roleEn: string;
  period: string;
  jobType: string | null;
  logoUrl: string | null;
  descId: string | null;
  descEn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExperiencePayload {
  company: string;
  roleId: string;
  roleEn: string;
  period: string;
  jobType?: string | null;
  logoUrl?: string | null;
  descId?: string | null;
  descEn?: string | null;
}

export interface EducationDTO {
  id: number;
  school: string;
  degreeId: string;
  degreeEn: string;
  logoUrl: string | null;
  period: string | null;
  descId: string | null;
  descEn: string | null;
  researchUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationPayload {
  school: string;
  degreeId: string;
  degreeEn: string;
  logoUrl?: string | null;
  period?: string | null;
  descId?: string | null;
  descEn?: string | null;
  researchUrl?: string | null;
}

export const experiencesApi = {
  getAll: async (): Promise<ExperienceDTO[]> => {
    const response = await apiClient.get<{ data: ExperienceDTO[] }>(
      API_ENDPOINT.EXPERIENCES,
    );
    return response.data.data;
  },

  create: async (payload: CreateExperiencePayload): Promise<ExperienceDTO> => {
    const response = await apiClient.post<{ data: ExperienceDTO }>(
      API_ENDPOINT.EXPERIENCES,
      payload,
    );
    return response.data.data;
  },

  update: async (
    id: number,
    payload: Partial<CreateExperiencePayload>,
  ): Promise<ExperienceDTO> => {
    const response = await apiClient.patch<{ data: ExperienceDTO }>(
      `${API_ENDPOINT.EXPERIENCES}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<{ id: number }> => {
    const response = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.EXPERIENCES}/${id}`,
    );
    return response.data.data;
  },
};

export const educationApi = {
  getAll: async (): Promise<EducationDTO[]> => {
    const response = await apiClient.get<{ data: EducationDTO[] }>(
      API_ENDPOINT.EDUCATION,
    );
    return response.data.data;
  },

  create: async (payload: CreateEducationPayload): Promise<EducationDTO> => {
    const response = await apiClient.post<{ data: EducationDTO }>(
      API_ENDPOINT.EDUCATION,
      payload,
    );
    return response.data.data;
  },

  update: async (
    id: number,
    payload: Partial<CreateEducationPayload>,
  ): Promise<EducationDTO> => {
    const response = await apiClient.patch<{ data: EducationDTO }>(
      `${API_ENDPOINT.EDUCATION}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<{ id: number }> => {
    const response = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.EDUCATION}/${id}`,
    );
    return response.data.data;
  },
};
