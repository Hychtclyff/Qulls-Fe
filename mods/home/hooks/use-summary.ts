import { useQuery } from "@tanstack/react-query";
import { fetchSummary } from "../services/summary.service";

export interface SummarySocialLink {
  id: number;
  profileId: number;
  name: string;
  handle: string | null;
  url: string;
  iconName: string;
  bgColor: string | null;
}

export interface SummaryProfile {
  id: number;
  fullName: string;
  roleId: string;
  roleEn: string;
  level: string | null;
  aboutId: string | null;
  aboutEn: string | null;
  imageUrl: string | null;
  email: string;
  location: string | null;
  cvUrl: string | null;
  createdAt: string;
  updatedAt: string;
  socialLinks: SummarySocialLink[];
}

export interface SummarySkill {
  id: number;
  name: string;
  categoryId: number | null;
  category: string;
  iconName: string | null;
  imageUrl: string | null;
  proficiency: number;
}

export interface ProjectRepositoryItem {
  label: string;
  repoUrl: string;
  githubRepoId?: string | null;
  stars: number;
  forks: number;
  language?: string | null;
  topics: string[];
  lastPushedAt?: string | null;
}

export interface SummaryProject {
  id: number;
  titleId: string;
  titleEn: string;
  descId: string | null;
  descEn: string | null;
  articleContent?: string | null;
  keywords?: string[];
  imageUrl: string | null;
  galleryImages?: string[];
  demoUrl: string | null;
  demoVideoUrl?: string | null;
  repoUrl: string | null;
  repositories?: ProjectRepositoryItem[];
  experienceId: number | null;
  developmentMethods: string[];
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
  techStack: SummarySkill[];
}

export interface SummaryExperience {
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

export interface SummaryEducation {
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

export interface SummaryCertification {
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
}

export interface SummaryData {
  profile: SummaryProfile;
  services: unknown[];
  skills: SummarySkill[];
  projects: SummaryProject[];
  experiences: SummaryExperience[];
  education: SummaryEducation[];
  certifications: SummaryCertification[];
}

export interface SummaryApiResponse {
  success: boolean;
  message: string;
  data: SummaryData;
}

export const useSummary = () => {
  const query = useQuery<SummaryApiResponse, Error, SummaryData>({
    queryKey: ["summary"],
    queryFn: fetchSummary,
    staleTime: 0,
    select: (response) => response.data,
  });

  return {
    ...query,
    profile: query.data?.profile,
    socialLinks: query.data?.profile?.socialLinks ?? [],
    skills: query.data?.skills ?? [],
    projects: query.data?.projects ?? [],
    experiences: query.data?.experiences ?? [],
    education: query.data?.education ?? [],
    certifications: query.data?.certifications ?? [],
    services: query.data?.services ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
