import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface ProjectRepositoryItemDTO {
  label: string;
  repoUrl: string;
  githubRepoId?: string | null;
  stars: number;
  forks: number;
  language?: string | null;
  topics: string[];
  lastPushedAt?: string | null;
}

export interface ProjectDTO {
  id: number;
  titleId: string;
  titleEn: string;
  descId: string | null;
  descEn: string | null;
  articleContent: string | null;
  keywords: string[];
  imageUrl: string | null;
  galleryImages?: string[];
  demoUrl: string | null;
  demoVideoUrl: string | null;
  repoUrl: string | null;
  repositories?: ProjectRepositoryItemDTO[];
  githubRepoId: string | null;
  githubStars: number;
  githubForks: number;
  githubLanguage: string | null;
  githubTopics: string[];
  lastPushedAt: string | null;
  isOpenSource: boolean;
  status: string;
  progress: number;
  priority: string;
  isFeatured: boolean;
  public: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  titleId: string;
  titleEn: string;
  descId?: string | null;
  descEn?: string | null;
  articleContent?: string | null;
  keywords?: string[];
  imageUrl?: string | null;
  galleryImages?: string[];
  demoUrl?: string | null;
  demoVideoUrl?: string | null;
  repoUrl?: string | null;
  repositories?: ProjectRepositoryItemDTO[];
  githubRepoId?: string | null;
  githubStars?: number;
  githubForks?: number;
  githubLanguage?: string | null;
  githubTopics?: string[];
  lastPushedAt?: string | null;
  isFeatured?: boolean;
  public?: boolean;
}

export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export const projectsApi = {
  getAll: async (): Promise<ProjectDTO[]> => {
    const response = await apiClient.get<{ data: ProjectDTO[] }>(API_ENDPOINT.PROJECTS);
    return response.data.data;
  },

  create: async (payload: CreateProjectPayload): Promise<ProjectDTO> => {
    const response = await apiClient.post<{ data: ProjectDTO }>(API_ENDPOINT.PROJECTS, payload);
    return response.data.data;
  },

  update: async (id: number, payload: UpdateProjectPayload): Promise<ProjectDTO> => {
    const response = await apiClient.patch<{ data: ProjectDTO }>(
      `${API_ENDPOINT.PROJECTS}/${id}`,
      payload,
    );
    return response.data.data;
  },

  remove: async (id: number): Promise<ProjectDTO> => {
    const response = await apiClient.delete<{ data: ProjectDTO }>(
      `${API_ENDPOINT.PROJECTS}/${id}`,
    );
    return response.data.data;
  },
};
