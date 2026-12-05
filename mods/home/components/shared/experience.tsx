'use client';

import { useState } from 'react';
import { Briefcase, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { TechCard } from '../ui/tech-card';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/common/components/public/ui/collapsible';
import type { SummaryExperience } from '../../hooks/use-summary';

interface ExperiencesProps {
  experiences: SummaryExperience[];
  locale: string;
  isLoading?: boolean;
}

export const Experiences = ({
  experiences,
  locale,
  isLoading = false,
}: ExperiencesProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations();
  const isEn = locale === 'en';

  const INITIAL_COUNT = 2;
  const initialItems = experiences.slice(0, INITIAL_COUNT);
  const collapsibleItems = experiences.slice(INITIAL_COUNT);
  const hasMore = collapsibleItems.length > 0;

  const renderExperienceItem = (exp: SummaryExperience, idx: number) => {
    const role = isEn ? exp.roleEn : exp.roleId;
    const description = isEn ? exp.descEn : exp.descId;
    const jobType = exp.jobType ?? 'Full-time';
    const isInternship =
      jobType.toLowerCase().includes('intern') ||
      role.toLowerCase().includes('intern') ||
      exp.company.toLowerCase().includes('magang');

    return (
      <div
        key={exp.id || idx}
        className="group relative border-l-2 border-slate-100 pb-2 pl-8 transition-colors hover:border-blue-200"
      >
        <div
          className={`absolute top-1.5 -left-[9px] h-4 w-4 rounded-full border-4 border-white shadow-sm ${
            isInternship ? 'bg-slate-400' : 'bg-blue-600'
          } z-10 transition-transform group-hover:scale-110`}
        />

        <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h4 className="text-lg font-bold text-slate-800 transition-colors group-hover:text-blue-600">
              {role}
            </h4>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold tracking-wide text-blue-600 uppercase">
              {exp.company}
              <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block"></span>
              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-slate-400 normal-case">
                {jobType}
              </span>
            </p>
          </div>

          <div className="mt-2 flex items-center gap-2 sm:mt-0">
            {isInternship && (
              <Badge
                variant="secondary"
                className="border-amber-100 bg-amber-50 text-[10px] text-amber-600 uppercase hover:bg-amber-100"
              >
                {t('intern')}
              </Badge>
            )}
            <Badge
              variant="outline"
              className="flex shrink-0 items-center gap-1 rounded border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px]"
            >
              <Calendar size={12} className="mr-1 text-slate-400" />
              {exp.period}
            </Badge>
          </div>
        </div>

        {description && (
          <p className="mt-3 text-sm leading-relaxed text-slate-600 md:text-base">
            {description}
          </p>
        )}
      </div>
    );
  };

  return (
    <TechCard title={t('career')} icon={Briefcase} className="col-span-1 md:col-span-12">
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : experiences.length === 0 ? (
        <p className="text-xs text-slate-400">
          {isEn ? 'No experiences yet.' : 'Belum ada pengalaman kerja.'}
        </p>
      ) : (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="flex w-full flex-col gap-6">
          <div id="experience" className="max-w-4xl space-y-8 pl-2 md:px-4">
            {initialItems.map((exp, idx) => renderExperienceItem(exp, idx))}

            {hasMore && (
              <CollapsibleContent className="space-y-8">
                {collapsibleItems.map((exp, idx) =>
                  renderExperienceItem(exp, idx + INITIAL_COUNT),
                )}
              </CollapsibleContent>
            )}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                >
                  {isOpen ? (
                    <>
                      {isEn ? 'Show Less' : 'Tampilkan Lebih Sedikit'}{' '}
                      <ChevronUp size={16} />
                    </>
                  ) : (
                    <>
                      {isEn ? 'View All' : 'Lihat Semua'} ({collapsibleItems.length}){' '}
                      <ChevronDown size={16} />
                    </>
                  )}
                </Button>
              </CollapsibleTrigger>
            </div>
          )}
        </Collapsible>
      )}
    </TechCard>
  );
};
