import { API_ENDPOINT, apiClient } from '@/lib/api';

export interface RepoData {
  githubRepoId: string;
  name: string;
  owner: string;
  description: string;
  url: string;
  homepage: string;
  stars: number;
  primaryLanguage: string;
  allLanguages: string[];
  topics: string[];
  lastPushed: string | null;
  forks: number;
}

interface Repository {
  target: string;
  type: string;
  count: number;
  repositories: RepoData[];
}

export interface ListOrg {
  id: string;
  login: string;
  description: string;
  avatarUrl: string;
  url: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubContributionsResponse {
  source: 'github' | 'gitlab' | 'fallback';
  username: string;
  totalContributions: number;
  days: ContributionDay[];
}

export const repositoryApi = {
  getAllAccessible: async (): Promise<Repository> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + '/all');
    return response.data.data;
  },

  getPersonaRepo: async (): Promise<Repository> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + '/Hychtclyff?type=user');
    return response.data.data;
  },

  getOrgRepo: async (nameOrg: string): Promise<Repository> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + `/${nameOrg}?type=org`);
    return response.data.data;
  },

  getListOrg: async (): Promise<ListOrg[]> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + `/orgs`);
    return response.data.data;
  },

  getContributions: async (): Promise<GithubContributionsResponse> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + '/contributions');
    return response.data.data;
  },

  getGitlabContributions: async (): Promise<GithubContributionsResponse> => {
    const response = await apiClient.get(API_ENDPOINT.REPOSITORY + '/gitlab/contributions');
    return response.data.data;
  },
};
