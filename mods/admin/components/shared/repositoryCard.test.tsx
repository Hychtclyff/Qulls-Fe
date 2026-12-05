import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { RepositoryCard } from './repositoryCard';
import type { RepoData } from '../../services/repository.service';

describe('RepositoryCard', () => {
  it('renders ISO string lastPushed and null lastPushed without toDateString TypeError', () => {
    const repoWithIso: RepoData = {
      githubRepoId: '1',
      name: 'qulls-porto',
      owner: 'Hychtclyff',
      description: 'Portfolio system',
      url: 'https://github.com/Hychtclyff/qulls-porto',
      homepage: 'https://qulls.io',
      stars: 12,
      primaryLanguage: 'TypeScript',
      allLanguages: ['TypeScript'],
      topics: ['nextjs', 'fastify'],
      lastPushed: '2026-05-01T10:00:00Z',
      forks: 2,
    };

    const { rerender } = render(<RepositoryCard repo={repoWithIso} onSync={vi.fn()} />);
    expect(screen.getByText('QULLS-PORTO')).toBeTruthy();
    expect(screen.getByText(/May 1, 2026/)).toBeTruthy();

    rerender(
      <RepositoryCard repo={{ ...repoWithIso, lastPushed: null }} onSync={vi.fn()} />,
    );
    expect(screen.getByText('N/A')).toBeTruthy();
  });
});
