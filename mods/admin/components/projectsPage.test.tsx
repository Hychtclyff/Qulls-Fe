import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { ProjectPage } from './projectsPage';
import { useProjects } from '../hooks/useProjects';
import { useRepo } from '../hooks/useRepository';

vi.mock('../hooks/useProjects', () => ({
  useProjects: vi.fn(),
}));

vi.mock('../hooks/useRepository', () => ({
  useRepo: vi.fn(),
}));

const mockedUseProjects = vi.mocked(useProjects);
const mockedUseRepo = vi.mocked(useRepo);

describe('ProjectPage (Vercel-style Select & Confirm Import)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    'shows only confirmed portfolio projects by default and imports selected GitHub repo on confirm',
    async () => {
    const createProject = vi.fn().mockResolvedValue({});

    mockedUseProjects.mockReturnValue({
      projects: [
        {
          id: 1,
          titleId: 'Confirmed App',
          titleEn: 'Confirmed App',
          descId: 'Already published',
          descEn: 'Already published',
          articleContent: '## Overview\nPublished case study',
          keywords: ['TypeScript'],
          imageUrl: null,
          demoUrl: null,
          demoVideoUrl: null,
          repoUrl: 'https://github.com/Hychtclyff/confirmed-app',
          githubRepoId: '100',
          githubStars: 5,
          githubForks: 1,
          githubLanguage: 'TypeScript',
          githubTopics: [],
          lastPushedAt: null,
          isOpenSource: true,
          status: 'Active',
          progress: 100,
          priority: 'Medium',
          isFeatured: false,
          public: true,
          createdAt: '2026-05-01T00:00:00.000Z',
          updatedAt: '2026-05-01T00:00:00.000Z',
        },
      ],
      isLoading: false,
      isError: false,
      createProject,
      isCreating: false,
      updateProject: vi.fn(),
      deleteProject: vi.fn(),
    });

    mockedUseRepo.mockReturnValue({
      orgs: [],
      allRepos: [],
      filteredRepos: [
        {
          githubRepoId: '200',
          name: 'new-service',
          owner: 'Hychtclyff',
          description: 'Fastify microservice',
          url: 'https://github.com/Hychtclyff/new-service',
          homepage: 'https://new-service.example.com',
          stars: 3,
          primaryLanguage: 'TypeScript',
          allLanguages: ['TypeScript'],
          topics: ['fastify'],
          lastPushed: '2026-05-01T10:00:00Z',
          forks: 0,
        },
      ],
      categories: ['ALL', 'TypeScript'],
      isLoading: false,
      selectedOrg: null,
      setSelectedOrg: vi.fn(),
      searchQuery: '',
      setSearchQuery: vi.fn(),
      selectedLang: 'ALL',
      setSelectedLang: vi.fn(),
      refetchRepos: vi.fn(),
    });

    render(<ProjectPage />);

    // Default view shows only confirmed DB project
    expect(screen.getAllByText('Confirmed App').length).toBeGreaterThan(0);
    expect(screen.queryByText('Hychtclyff/new-service')).toBeNull();

    // Open searchable Popover Select
    fireEvent.click(screen.getByText('Tambah Project dari Git'));
    expect(screen.getByText('Hychtclyff/new-service')).toBeTruthy();

    // Select repo -> opens confirmation dialog
    fireEvent.click(screen.getByText('Hychtclyff/new-service'));
    expect(screen.getByText('Konfirmasi Project: new-service')).toBeTruthy();

    // Confirm import (initial article + keyword pill are pre-populated from repo)
    fireEvent.click(screen.getByText('Konfirmasi & Simpan'));

    await waitFor(() => {
      expect(createProject).toHaveBeenCalledWith(
        expect.objectContaining({
          titleEn: 'new-service',
          titleId: 'new-service',
          githubRepoId: '200',
          repoUrl: 'https://github.com/Hychtclyff/new-service',
          demoUrl: 'https://new-service.example.com',
          keywords: expect.arrayContaining(['fastify', 'TypeScript']),
          public: true,
        }),
      );
    });
    },
    15000,
  );
});
