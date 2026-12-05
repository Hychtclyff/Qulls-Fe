'use client';

import { ArrowUpRight, Server, Zap } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { TechCard } from '../ui/tech-card';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import type { SummaryProject } from '../../hooks/use-summary';
import { getGithubOgImageUrl } from '@/lib/github-thumbnail';

interface ProjectsProps {
  projects: SummaryProject[];
  locale: string;
  isLoading?: boolean;
}

export const Projects = ({
  projects,
  locale,
  isLoading = false,
}: ProjectsProps) => {
  const t = useTranslations();
  const isEn = locale === 'en';

  return (
    <div id="projects" className="col-span-1 flex flex-col gap-6 md:col-span-12">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-1.5 text-blue-600">
            <Server size={16} />
          </div>
          {t('projects.title')}
        </h2>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-8">
          <div className="h-64 w-full animate-pulse rounded-3xl bg-slate-100" />
        </div>
      ) : projects.length === 0 ? (
        <TechCard className="border-slate-200/80">
          <p className="text-sm text-slate-400">
            {isEn ? 'No public projects published yet.' : 'Belum ada proyek publik.'}
          </p>
        </TechCard>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {projects.map((project) => {
            const title = isEn ? project.titleEn : project.titleId;
            const description = (isEn ? project.descEn : project.descId) ?? '';
            const targetUrl = project.demoUrl || project.repoUrl;
            const coverImage =
              project.imageUrl || getGithubOgImageUrl(project.repoUrl);

            return (
              <TechCard
                key={project.id}
                noPadding
                className="group cursor-pointer !overflow-hidden border-slate-200/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-full flex-col md:flex-row">
                  <div className="group relative aspect-[2/1] w-full overflow-hidden bg-slate-50 md:aspect-auto md:h-auto md:w-5/12">
                    {coverImage ? (
                      <Image
                        fill
                        src={coverImage}
                        alt={title}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain object-center transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-300">
                        <Server size={36} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-blue-900/10 mix-blend-multiply"></div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent"></div>
                  </div>

                  <div className="relative flex flex-1 flex-col justify-center bg-white p-6 md:p-10">
                    <div className="absolute top-0 right-0 h-6 w-6 border-t border-r border-slate-100"></div>

                    <div className="mb-4 flex items-center gap-3">
                      <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                        <Zap size={18} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 transition-colors group-hover:text-blue-600 md:text-2xl">
                        {title}
                      </h3>
                    </div>

                    {description && (
                      <p className="mb-8 line-clamp-3 max-w-2xl text-sm leading-relaxed text-slate-500 md:text-base">
                        {description}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-6 border-t border-slate-50 pt-6">
                      <div className="flex flex-wrap gap-2">
                        {project.techStack?.map((tech) => (
                          <Badge
                            key={tech.id}
                            variant="secondary"
                            className="border border-slate-200 bg-slate-100 font-mono text-[10px] text-slate-600"
                          >
                            {tech.name}
                          </Badge>
                        ))}
                      </div>

                      <Button
                        variant="ghost"
                        asChild
                        className="ml-auto h-9 font-bold text-blue-600 hover:bg-blue-50 hover:text-blue-700 md:ml-0"
                      >
                        <a
                          href={targetUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={!targetUrl ? 'pointer-events-none opacity-50' : ''}
                        >
                          {isEn ? 'View Project' : 'Lihat Proyek'}{' '}
                          <ArrowUpRight size={14} className="ml-2" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </TechCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
