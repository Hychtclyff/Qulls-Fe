import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import Portfolio from './page';
import { useSummary } from '../hooks/use-summary';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => '/id',
}));

vi.mock('next-intl', () => ({
  useLocale: () => 'id',
  useTranslations: () => (key: string) => key,
}));

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt || ''} />
  ),
}));

vi.mock('../hooks/use-summary', () => ({
  useSummary: vi.fn(),
}));

const mockedUseSummary = vi.mocked(useSummary);

describe('Public Bento Portfolio Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it(
    'renders 3-column Bento UI with dynamic backend summary and morphs sections',
    async () => {
    mockedUseSummary.mockReturnValue({
      profile: {
        id: 1,
        fullName: 'Dynamic User',
        roleId: 'Arsitek Sistem',
        roleEn: 'System Architect',
        level: 'Level 50',
        aboutId: 'Deskripsi dinamis dari backend',
        aboutEn: 'Dynamic description from backend',
        imageUrl: null,
        email: 'dynamic@example.com',
        location: 'Jakarta',
        cvUrl: 'https://example.com/cv.pdf',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        socialLinks: [
          {
            id: 1,
            profileId: 1,
            name: 'GitHub',
            handle: 'dyn',
            url: 'https://github.com/dyn',
            iconName: 'Github',
            bgColor: null,
          },
        ],
      },
      socialLinks: [],
      skills: [
        {
          id: 1,
          name: 'Prisma',
          categoryId: 1,
          category: 'Backend',
          iconName: 'Database',
          imageUrl: null,
          proficiency: 90,
        },
      ],
      projects: [
        {
          id: 1,
          titleId: 'Proyek Dinamis',
          titleEn: 'Dynamic Project',
          descId: 'Dibangun dengan Fastify & Prisma',
          descEn: 'Built with Fastify & Prisma',
          imageUrl: null,
          demoUrl: 'https://demo.example.com',
          repoUrl: null,
          experienceId: null,
          developmentMethods: [],
          githubRepoId: null,
          githubStars: 0,
          githubForks: 0,
          githubLanguage: 'TypeScript',
          githubTopics: [],
          lastPushedAt: null,
          isOpenSource: true,
          status: 'Active',
          progress: 100,
          priority: 'High',
          isFeatured: true,
          public: true,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
          techStack: [],
        },
      ],
      experiences: [
        {
          id: 1,
          company: 'Tech Nusantara',
          roleId: 'Backend Lead',
          roleEn: 'Backend Lead',
          period: '2025 - Present',
          jobType: 'Full-time',
          logoUrl: null,
          descId: 'Memimpin migrasi Prisma',
          descEn: 'Leading Prisma migration',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      education: [
        {
          id: 1,
          school: 'Institut Teknologi',
          degreeId: 'S1 Informatika',
          degreeEn: 'B.Sc. Informatics',
          logoUrl: null,
          period: '2020 - 2024',
          descId: 'Riset sistem terdistribusi',
          descEn: 'Distributed systems research',
          researchUrl: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      certifications: [
        {
          id: 1,
          name: 'AWS Certified',
          issuerId: 1,
          issuer: 'AWS',
          year: '2025',
          url: null,
          imageUrl: null,
          credentialId: 'AWS-001',
          descId: 'Sertifikasi cloud',
          descEn: 'Cloud certification',
        },
      ],
      services: [],
      isLoading: false,
      isError: false,
    } as unknown as ReturnType<typeof useSummary>);

    render(<Portfolio />);

    // Default 3-Col Beranda (Summary + Keahlian)
    expect(screen.getByText('Deskripsi dinamis dari backend')).toBeTruthy();
    expect(screen.getByText('Prisma')).toBeTruthy();
    expect(screen.getByText('GitHub')).toBeTruthy();
    expect(screen.getByText('GitLab')).toBeTruthy();
    expect(screen.getByText('Proyek Dinamis')).toBeTruthy();

    // Morph to Tentang (Bio, Experience & Education)
    fireEvent.click(screen.getByLabelText('Tentang'));
    expect(await screen.findByText(/Tech Nusantara/)).toBeTruthy();
    expect(await screen.findByText('Institut Teknologi')).toBeTruthy();

    // Morph to Pencapaian (Certifications)
    fireEvent.click(screen.getByLabelText('Pencapaian'));
    expect(await screen.findByText('AWS Certified')).toBeTruthy();

    // Morph to Full-Width Projects
    fireEvent.click(screen.getByTitle('Buka Showcase Proyek Full-Width'));
    const projectDescs = await screen.findAllByText('Dibangun dengan Fastify & Prisma');
    expect(projectDescs.length).toBeGreaterThan(0);
    },
    20000,
  );

  it('shows error banner when backend summary fails', () => {
    mockedUseSummary.mockReturnValue({
      profile: undefined,
      socialLinks: [],
      skills: [],
      projects: [],
      experiences: [],
      education: [],
      certifications: [],
      services: [],
      isLoading: false,
      isError: true,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useSummary>);

    render(<Portfolio />);
    expect(screen.getByText('Gagal memuat data portofolio dari server.')).toBeTruthy();
  });
});
