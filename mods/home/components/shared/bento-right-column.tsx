'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  FolderGit2,
  GitFork,
  GraduationCap,
  Languages,
  Pin,
  Search,
  Settings2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import type {
  SummaryCertification,
  SummaryEducation,
  SummaryProfile,
  SummaryProject,
} from '../../hooks/use-summary';
import type { BentoSection } from './bento-center-column';
import { ThemeToggleButton } from '../ui/theme-toggle-button';
import { getGithubOgImageUrl } from '@/lib/github-thumbnail';

interface BentoRightColumnProps {
  onSelectSection: (section: BentoSection) => void;
  onSelectProject: (projectId: number) => void;
  onToggleLocale: () => void;
  locale: string;
  profile?: SummaryProfile;
  projects: SummaryProject[];
  certifications: SummaryCertification[];
  education: SummaryEducation[];
  isLoading?: boolean;
}

export const BentoRightColumn = ({
  onSelectSection,
  onSelectProject,
  onToggleLocale,
  locale,
  profile,
  projects,
  certifications,
  education,
  isLoading = false,
}: BentoRightColumnProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isEn = locale === 'en';

  const filteredProjects = projects.filter((project) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      project.titleId,
      project.titleEn,
      project.descId ?? '',
      project.descEn ?? '',
      project.githubLanguage ?? '',
      ...project.githubTopics,
      ...project.techStack.map((s) => s.name),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 lg:col-span-4">
        <div className="h-96 flex-1 animate-pulse rounded-[26px] bg-slate-100" />
        <div className="h-28 animate-pulse rounded-[24px] bg-slate-100" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      className="flex flex-col gap-3.5 lg:col-span-4 lg:h-full lg:min-h-0 lg:overflow-hidden"
    >
      {/* Top Card: Search + Confirmed Projects Bento */}
      <div className="flex flex-col gap-3 rounded-[26px] border border-slate-200/80 bg-white/95 p-4 shadow-sm transition-shadow duration-200 hover:border-blue-300/70 hover:shadow-lg lg:min-h-0 lg:flex-1 lg:overflow-hidden dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-blue-500/60">
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn ? 'Filter projects (Next.js, AI...)' : 'Filter proyek (Next.js, AI...)'
              }
              className="w-full rounded-full border border-slate-200 bg-slate-50/80 py-2 pr-4 pl-9 text-xs text-slate-800 placeholder-slate-400 transition outline-none focus:border-blue-400 focus:bg-white dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>

          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              title={`Contact ${profile.fullName}`}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/60"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Hire
            </a>
          )}
        </div>

        {/* Confirmed Projects Vertical Card List — Rapi & Informatif */}
        <div className="custom-scrollbar flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-0.5 lg:max-h-none lg:min-h-0 lg:flex-1">
          {filteredProjects.length === 0 ? (
            <div className="flex min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center dark:border-slate-700 dark:bg-slate-950/40">
              <FolderGit2 size={24} className="mb-2 text-slate-300 dark:text-slate-600" />
              <p className="text-xs text-slate-400">
                {isEn ? 'No matching public projects.' : 'Belum ada proyek publik yang cocok.'}
              </p>
            </div>
          ) : (
            filteredProjects.map((project) => {
              const title = isEn ? project.titleEn : project.titleId;
              const desc = (isEn ? project.descEn : project.descId) || '';
              const previewImage =
                project.imageUrl ||
                getGithubOgImageUrl(
                  project.repositories?.[0]?.repoUrl ?? project.repoUrl,
                );

              return (
                <motion.button
                  key={project.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onSelectProject(project.id)}
                  className="group flex w-full shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left transition-all hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-blue-500/60"
                >
                  {/* Preview Image Header */}
                  <div className="relative h-28 w-full overflow-hidden border-b border-slate-100 bg-gradient-to-br from-slate-100 via-blue-50/50 to-indigo-50/60 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60">
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 360px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:18px_18px] text-slate-400 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)]">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200/80 bg-white/90 text-blue-600 shadow-xs dark:border-blue-800 dark:bg-slate-900 dark:text-blue-400">
                          <FolderGit2 size={18} />
                        </div>
                        <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {project.githubLanguage || 'Project Preview'}
                        </span>
                      </div>
                    )}

                    {/* Featured / Status Badge */}
                    <div className="absolute top-2.5 right-2.5">
                      {project.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-900 shadow-xs">
                          <Pin size={10} />
                          Featured
                        </span>
                      ) : (
                        <span className="rounded-full border border-slate-200/80 bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200">
                          {project.githubLanguage || project.status}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body: Title, 2-line Desc & Tech Stack */}
                  <div className="space-y-2 p-3.5">
                    <h3 className="line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {desc ||
                        (isEn
                          ? 'No description provided for this project.'
                          : 'Belum ada deskripsi untuk proyek ini.')}
                    </p>

                    {(project.techStack.length > 0 || project.githubLanguage) && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {project.techStack.length > 0 ? (
                          project.techStack.slice(0, 4).map((tech) => (
                            <span
                              key={tech.id}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                            >
                              {tech.name}
                            </span>
                          ))
                        ) : (
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
                            {project.githubLanguage}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer Meta */}
                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-3.5 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                    <div className="flex items-center gap-2.5 font-mono text-[10px]">
                      <span className="inline-flex items-center gap-1">
                        <Star size={11} className="text-amber-500" />
                        {project.githubStars}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork size={11} className="text-slate-400" />
                        {project.githubForks}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      {isEn ? 'View' : 'Detail'}
                      <ArrowUpRight size={12} />
                    </span>
                  </div>
                </motion.button>
              );
            })
          )}
        </div>

        {/* Footer ringkas untuk buka Showcase Full-Width */}
        <button
          type="button"
          onClick={() => onSelectSection('proyek')}
          className="flex shrink-0 items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-left transition hover:border-blue-300 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-blue-500/60 dark:hover:bg-slate-800"
        >
          <span className="font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300">
            {filteredProjects.length}{' '}
            {isEn ? 'Featured Projects' : 'Proyek Pilihan'}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
            {isEn ? 'Open Showcase' : 'Buka Showcase'}
            <ArrowUpRight size={13} />
          </span>
        </button>
      </div>

      {/* Bottom Row: Certifications Summary & Utility Dock */}
      <div className="flex shrink-0 items-stretch gap-3">
        <button
          type="button"
          onClick={() => onSelectSection('pencapaian')}
          className="group flex min-w-0 flex-1 flex-col justify-between gap-2.5 rounded-[24px] border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-blue-500/60"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {isEn ? 'Credentials' : 'Kredensial'}
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-600 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-400">
              VERIFIED
            </span>
          </div>

          <div className="space-y-2">
            {/* Kampus Highlight */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-400">
                <GraduationCap size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-slate-900 dark:text-slate-100">
                  {education[0]?.school ?? 'Universitas Jambi'}
                </p>
                <p className="truncate text-[10px] text-slate-400">
                  {(isEn ? education[0]?.degreeEn : education[0]?.degreeId) ??
                    'S.Kom • Cum Laude 3.87'}
                </p>
              </div>
            </div>

            {/* Sertifikasi Highlight */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600 dark:border-blue-900 dark:bg-blue-950/70 dark:text-blue-400">
                <ShieldCheck size={14} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-slate-900 dark:text-slate-100">
                  {certifications[0]?.name ?? 'Junior Cyber Security'}
                </p>
                <p className="truncate font-mono text-[10px] text-slate-400">
                  {certifications[0]?.issuer ?? 'BNSP'} • {certifications.length}{' '}
                  {isEn ? 'certs' : 'sertifikat'}
                </p>
              </div>
              <Award
                size={14}
                className="shrink-0 text-amber-500 transition-transform group-hover:scale-110"
              />
            </div>
          </div>
        </button>

        {/* Vertical Mini Utility Dock: Theme, Language & Admin */}
        <div className="flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-[24px] border border-slate-200/80 bg-white/95 p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900/95">
          <ThemeToggleButton label={isEn ? 'Toggle theme' : 'Ganti tema'} />
          <button
            type="button"
            onClick={onToggleLocale}
            title={isEn ? 'Switch to Indonesian' : 'Ganti ke Bahasa Inggris'}
            aria-label="Toggle Language Dock"
            className="flex h-8 w-8 flex-col items-center justify-center gap-0.5 rounded-full border border-slate-200 bg-white font-mono text-[9px] font-bold text-slate-700 uppercase shadow-xs transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-400"
          >
            <Languages size={11} />
            <span className="leading-none">{locale}</span>
          </button>
          <Link
            href={`/${locale}/admin`}
            title={isEn ? 'Open Admin Dashboard' : 'Buka Dashboard Admin'}
            aria-label="Admin Dashboard"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400"
          >
            <Settings2 size={13} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
