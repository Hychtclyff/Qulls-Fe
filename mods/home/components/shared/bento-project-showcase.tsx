'use client';

import { useState } from 'react';
import {
  ExternalLink,
  GitFork,
  Github,
  LayoutGrid,
  Server,
  Star,
  User,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { ArticleRenderer } from '@/common/components/public/ArticleRenderer';
import type { SummaryProject } from '../../hooks/use-summary';
import type { BentoSection } from './bento-center-column';
import { ThemeToggleButton } from '../ui/theme-toggle-button';

interface BentoProjectShowcaseProps {
  projects: SummaryProject[];
  selectedProjectId: number | null;
  onSelectProject: (id: number) => void;
  onSelectSection: (section: BentoSection) => void;
  locale: string;
}

export const BentoProjectShowcase = ({
  projects,
  selectedProjectId,
  onSelectProject,
  onSelectSection,
  locale,
}: BentoProjectShowcaseProps) => {
  const isEn = locale === 'en';
  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0] ?? null;

  const [repoTabState, setRepoTabState] = useState<{
    projectId: number;
    index: number;
  }>({ projectId: -1, index: 0 });
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const galleryList = activeProject
    ? Array.from(
        new Set(
          [
            ...(activeProject.galleryImages ?? []),
            activeProject.imageUrl,
          ].filter((u): u is string => Boolean(u)),
        ),
      ).slice(0, 3)
    : [];

  const projectRepos = activeProject
    ? activeProject.repositories && activeProject.repositories.length > 0
      ? activeProject.repositories
      : activeProject.repoUrl
        ? [
            {
              label: isEn ? 'Repository' : 'Repositori',
              repoUrl: activeProject.repoUrl,
              githubRepoId: activeProject.githubRepoId,
              stars: activeProject.githubStars,
              forks: activeProject.githubForks,
              language: activeProject.githubLanguage,
              topics: activeProject.githubTopics ?? [],
              lastPushedAt: activeProject.lastPushedAt,
            },
          ]
        : []
    : [];

  const activeRepoIndex =
    activeProject && repoTabState.projectId === activeProject.id
      ? Math.min(repoTabState.index, Math.max(0, projectRepos.length - 1))
      : 0;
  const activeRepo = projectRepos[activeRepoIndex] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      style={{
        filter: 'drop-shadow(0 6px 18px rgba(15, 23, 42, 0.06))',
        transform: 'translateZ(0)',
      }}
      className="flex min-h-[480px] lg:col-span-8 lg:h-full lg:min-h-0"
    >
      <div className="cutout-top-left flex h-full w-full flex-col justify-between gap-4 overflow-hidden rounded-[28px] bg-white/95 p-4 sm:p-6 dark:bg-slate-900/95">
      {/* Header Bar: boundary line sits below cutout height, content starts strictly below */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 pb-4 lg:min-h-[84px] lg:pl-32 dark:border-slate-800">
        <div className="min-w-0">
          <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-blue-700 uppercase dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
            {activeProject?.githubLanguage ?? activeProject?.status ?? 'PORTFOLIO PROJECT'}
          </span>
          <h2 className="mt-1 truncate text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-slate-100">
            {activeProject
              ? isEn
                ? activeProject.titleEn
                : activeProject.titleId
              : isEn
                ? 'No Projects'
                : 'Belum Ada Proyek'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggleButton label={isEn ? 'Toggle theme' : 'Ganti tema'} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelectSection('tentang')}
            className="rounded-full text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <User size={13} className="mr-1.5 text-blue-600 dark:text-blue-400" />
            {isEn ? 'About' : 'Tentang'}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => onSelectSection('beranda')}
            className="rounded-full bg-slate-900 text-xs text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <LayoutGrid size={13} className="mr-1.5" />
            {isEn ? 'Home' : 'Beranda'}
          </Button>
        </div>
      </div>

      {/* Main Project Details */}
      {activeProject ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-2.5 lg:col-span-4 lg:h-full lg:min-h-0">
            {galleryList.length >= 3 ? (
              <div className="grid h-56 grid-cols-2 grid-rows-2 gap-2 lg:h-full lg:min-h-[240px]">
                <button
                  type="button"
                  onClick={() => setLightboxImage(galleryList[0])}
                  className="group relative col-span-2 overflow-hidden rounded-[20px] border border-slate-200 bg-slate-100 text-left dark:border-slate-800 dark:bg-slate-950"
                >
                  <Image
                    src={galleryList[0]}
                    alt={`${isEn ? activeProject.titleEn : activeProject.titleId} preview 1`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 35vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
                    <div className="flex items-center gap-2.5 font-mono text-[11px]">
                      <span className="flex items-center gap-1">
                        <Star size={11} className="text-amber-400" />
                        {activeRepo?.stars ?? activeProject.githubStars}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork size={11} className="text-blue-300" />
                        {activeRepo?.forks ?? activeProject.githubForks}
                      </span>
                    </div>
                    {(activeRepo?.language ?? activeProject.githubLanguage) && (
                      <span className="rounded-full border border-white/20 bg-black/40 px-2 py-0.5 font-mono text-[10px]">
                        {activeRepo?.language ?? activeProject.githubLanguage}
                      </span>
                    )}
                  </div>
                </button>
                {galleryList.slice(1, 3).map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxImage(imgUrl)}
                    className="group relative overflow-hidden rounded-[16px] border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <Image
                      src={imgUrl}
                      alt={`${isEn ? activeProject.titleEn : activeProject.titleId} preview ${idx + 2}`}
                      fill
                      sizes="(max-width: 1024px) 50vw, 18vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            ) : galleryList.length === 2 ? (
              <div className="grid h-56 grid-cols-1 grid-rows-2 gap-2 lg:h-full lg:min-h-[240px]">
                {galleryList.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxImage(imgUrl)}
                    className="group relative overflow-hidden rounded-[18px] border border-slate-200 bg-slate-100 text-left dark:border-slate-800 dark:bg-slate-950"
                  >
                    <Image
                      src={imgUrl}
                      alt={`${isEn ? activeProject.titleEn : activeProject.titleId} preview ${idx + 1}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 35vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {idx === 0 && (
                      <>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                        <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
                          <div className="flex items-center gap-2.5 font-mono text-[11px]">
                            <span className="flex items-center gap-1">
                              <Star size={11} className="text-amber-400" />
                              {activeRepo?.stars ?? activeProject.githubStars}
                            </span>
                            <span className="flex items-center gap-1">
                              <GitFork size={11} className="text-blue-300" />
                              {activeRepo?.forks ?? activeProject.githubForks}
                            </span>
                          </div>
                          {(activeRepo?.language ?? activeProject.githubLanguage) && (
                            <span className="rounded-full border border-white/20 bg-black/40 px-2 py-0.5 font-mono text-[10px]">
                              {activeRepo?.language ?? activeProject.githubLanguage}
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="group relative h-48 overflow-hidden rounded-[22px] border border-slate-200 bg-slate-100 sm:h-56 lg:h-full lg:min-h-[220px] dark:border-slate-800 dark:bg-slate-950">
                {galleryList[0] ? (
                  <button
                    type="button"
                    onClick={() => setLightboxImage(galleryList[0])}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={galleryList[0]}
                      alt={isEn ? activeProject.titleEn : activeProject.titleId}
                      fill
                      sizes="(max-width: 1024px) 100vw, 35vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-slate-300 dark:from-slate-900 dark:to-slate-800 dark:text-slate-600">
                    <Server size={44} />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="flex items-center gap-1">
                      <Star size={12} className="text-amber-400" />
                      {activeRepo?.stars ?? activeProject.githubStars}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork size={12} className="text-blue-300" />
                      {activeRepo?.forks ?? activeProject.githubForks}
                    </span>
                  </div>
                  {(activeRepo?.language ?? activeProject.githubLanguage) && (
                    <span className="rounded-full border border-white/20 bg-black/40 px-2.5 py-0.5 font-mono text-[10px]">
                      {activeRepo?.language ?? activeProject.githubLanguage}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex h-full min-h-0 flex-col justify-between gap-3 py-1 lg:col-span-8">
            <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              <div className="flex flex-wrap gap-1.5">
                {activeProject.techStack.map((tech) => (
                  <Badge
                    key={tech.id}
                    variant="secondary"
                    className="border border-blue-100 bg-blue-50 font-mono text-[10px] text-blue-700 dark:border-blue-900 dark:bg-blue-950/70 dark:text-blue-300"
                  >
                    {tech.name}
                  </Badge>
                ))}
                {(activeProject.keywords ?? []).map((kw) => (
                  <Badge
                    key={kw}
                    variant="outline"
                    className="border-indigo-200 bg-indigo-50/70 font-mono text-[10px] text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    #{kw}
                  </Badge>
                ))}
                {activeProject.githubTopics.map((topic) => (
                  <Badge
                    key={topic}
                    variant="outline"
                    className="font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    #{topic}
                  </Badge>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {(isEn ? activeProject.descEn : activeProject.descId) ||
                  (isEn
                    ? 'No description provided for this project.'
                    : 'Belum ada deskripsi untuk proyek ini.')}
              </p>

              {/* Video Demo Player */}
              {activeProject.demoVideoUrl && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-700">
                  {activeProject.demoVideoUrl.includes('youtube.com') ||
                  activeProject.demoVideoUrl.includes('youtu.be') ? (
                    <iframe
                      src={activeProject.demoVideoUrl
                        .replace('watch?v=', 'embed/')
                        .replace('youtu.be/', 'www.youtube.com/embed/')}
                      title={`${activeProject.titleEn} demo video`}
                      className="aspect-video w-full"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={activeProject.demoVideoUrl}
                      controls
                      className="aspect-video w-full"
                    />
                  )}
                </div>
              )}

              {/* Artikel Studi Kasus Proyek */}
              {activeProject.articleContent && (
                <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                  <ArticleRenderer content={activeProject.articleContent} />
                </div>
              )}
            </div>

            <div className="shrink-0 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {projectRepos.length > 1 && (
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {isEn ? 'Microservice Repositories' : 'Repositori Microservice'}
                  </p>
                  <div
                    role="tablist"
                    aria-label={
                      isEn ? 'Project Repositories' : 'Repositori Proyek'
                    }
                    className="flex flex-wrap gap-1.5"
                  >
                    {projectRepos.map((repo, idx) => {
                      const isActiveTab = idx === activeRepoIndex;
                      return (
                        <button
                          key={`${repo.repoUrl}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={isActiveTab}
                          onClick={() =>
                            setRepoTabState({
                              projectId: activeProject.id,
                              index: idx,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition ${
                            isActiveTab
                              ? 'bg-slate-900 text-white shadow-xs dark:bg-blue-600'
                              : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          <Github size={11} />
                          <span>{repo.label}</span>
                          {repo.language && (
                            <span className="opacity-70">({repo.language})</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {(activeProject.demoUrl || activeRepo?.repoUrl) && (
                <div className="flex flex-wrap gap-2">
                  {activeProject.demoUrl && (
                    <Button
                      asChild
                      size="sm"
                      className="rounded-full bg-blue-600 hover:bg-blue-700"
                    >
                      <a
                        href={activeProject.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={13} className="mr-1.5" />
                        Live Demo
                      </a>
                    </Button>
                  )}
                  {activeRepo?.repoUrl && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-full dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <a
                        href={activeRepo.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Github size={13} className="mr-1.5" />
                        {projectRepos.length > 1
                          ? `Repository (${activeRepo.label})`
                          : 'Repository'}
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Project Selector Strip */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {projects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectProject(proj.id)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition ${
                    proj.id === activeProject.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  0{idx + 1}. {(isEn ? proj.titleEn : proj.titleId).split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
          {isEn ? 'No public projects published yet.' : 'Belum ada proyek publik.'}
        </div>
      )}
      </div>
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[85vh] max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 z-10 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <X size={16} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage}
              alt="Screenshot preview"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
};
