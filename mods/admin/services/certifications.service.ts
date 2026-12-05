import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface IssuerDTO {
  id: number;
  name: string;
  logoUrl: string | null;
}

export interface CertificationDTO {
  id: number;
  name: string;
  issuerId: number | null;
  issuer: string;
  year: string | null;
  url: string | null;
  imageUrl: string | null;
  credentialId: string | null;
  descId: string | null;
  descEn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCertificationPayload {
  name: string;
  issuerId?: number | null;
  year?: string | null;
  url?: string | null;
  imageUrl?: string | null;
  credentialId?: string | null;
  descId?: string | null;
  descEn?: string | null;
}

export const certificationsApi = {
  getAll: async (): Promise<CertificationDTO[]> => {
    const response = await apiClient.get<{ data: CertificationDTO[] }>(
      API_ENDPOINT.CERTIFICATIONS,
    );
    return response.data.data;
  },

  getIssuers: async (): Promise<IssuerDTO[]> => {
    const response = await apiClient.get<{ data: IssuerDTO[] }>(
      API_ENDPOINT.CERTIFICATION_ISSUERS,
    );
    return response.data.data;
  },

  createIssuer: async (payload: {
    name: string;
    logoUrl?: string | null;
  }): Promise<IssuerDTO> => {
    const response = await apiClient.post<{ data: IssuerDTO }>(
      API_ENDPOINT.CERTIFICATION_ISSUERS,
      payload,
    );
    return response.data.data;
  },

  create: async (
    payload: CreateCertificationPayload,
  ): Promise<CertificationDTO> => {
    const response = await apiClient.post<{ data: CertificationDTO }>(
      API_ENDPOINT.CERTIFICATIONS,
      payload,
    );
    return response.data.data;
  },

  update: async (
    id: number,
    payload: Partial<CreateCertificationPayload>,
  ): Promise<CertificationDTO> => {
    const response = await apiClient.patch<{ data: CertificationDTO }>(
      `${API_ENDPOINT.CERTIFICATIONS}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<{ id: number }> => {
    const response = await apiClient.delete<{ data: { id: number } }>(
      `${API_ENDPOINT.CERTIFICATIONS}/${id}`,
    );
    return response.data.data;
  },
};
