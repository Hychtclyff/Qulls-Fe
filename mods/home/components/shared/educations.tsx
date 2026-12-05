'use client';

import { useState } from 'react';
import { GraduationCap, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { TechCard } from '../ui/tech-card';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/common/components/public/ui/collapsible';
import type { SummaryEducation } from '../../hooks/use-summary';

interface EducationsProps {
  education: SummaryEducation[];
  locale: string;
  isLoading?: boolean;
}

export const Educations = ({
  education,
  locale,
  isLoading = false,
}: EducationsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations();
  const isEn = locale === 'en';

  const INITIAL_COUNT = 1;
  const initialItems = education.slice(0, INITIAL_COUNT);
  const collapsibleItems = education.slice(INITIAL_COUNT);
  const hasMore = collapsibleItems.length > 0;
  const totalItems = education.length;

  const renderEducationItem = (edu: SummaryEducation, actualIndex: number) => {
    const isLastItem = actualIndex === totalItems - 1;
    const degree = isEn ? edu.degreeEn : edu.degreeId;
    const description = isEn ? edu.descEn : edu.descId;

    return (
      <div
        key={edu.id}
        className="group relative flex items-start gap-4 overflow-hidden rounded-xl p-2 transition-colors hover:bg-slate-50"
      >
        <div className="relative mt-1.5 flex h-full shrink-0 flex-col items-center">
          <div className="relative z-10 h-2.5 w-2.5 rounded-full border-2 border-slate-300 bg-white transition-colors group-hover:border-blue-500"></div>
          {!isLastItem && (
            <div className="absolute top-2.5 h-full min-h-[80px] w-[1px] bg-slate-200"></div>
          )}
        </div>

        <div className="w-full pb-2">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white p-1">
              {edu.logoUrl ? (
                <Image
                  src={edu.logoUrl}
                  alt={edu.school}
                  fill
                  className="object-contain p-1"
                  sizes="40px"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-50 text-slate-300">
                  <GraduationCap size={16} />
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <h4 className="text-sm leading-tight font-bold tracking-wide text-slate-800 uppercase transition-colors group-hover:text-blue-600">
                {degree}
              </h4>
              <p className="mt-0.5 text-xs font-medium text-slate-500">{edu.school}</p>
            </div>
          </div>

          {edu.period && (
            <Badge
              variant="secondary"
              className="mt-3 h-5 border border-slate-200 bg-slate-100 px-2 py-0 font-mono text-[10px] text-slate-600"
            >
              {edu.period}
            </Badge>
          )}

          {description && (
            <p className="mt-2 text-xs leading-relaxed text-slate-500">{description}</p>
          )}

          {edu.researchUrl && (
            <a
              href={edu.researchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 transition-colors hover:text-blue-800"
            >
              {isEn ? 'View Research Publication' : 'Lihat Publikasi Riset'}{' '}
              <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      </div>
    );
  };

  return (
    <TechCard title={t('edu')} icon={GraduationCap} className="md:col-span-6">
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-16 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : education.length === 0 ? (
        <p className="text-xs text-slate-400">
          {isEn ? 'No education entries yet.' : 'Belum ada data pendidikan.'}
        </p>
      ) : (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="flex h-full flex-col">
          <div className="flex flex-col justify-center space-y-2">
            {initialItems.map((edu, idx) => renderEducationItem(edu, idx))}

            {hasMore && (
              <CollapsibleContent className="space-y-2">
                {collapsibleItems.map((edu, idx) =>
                  renderEducationItem(edu, idx + INITIAL_COUNT),
                )}
              </CollapsibleContent>
            )}
          </div>

          {hasMore && (
            <div className="mt-auto flex justify-center pt-2">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-2 text-xs text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                >
                  {isOpen ? (
                    <>
                      {isEn ? 'Show Less' : 'Tampilkan Lebih Sedikit'}{' '}
                      <ChevronUp size={14} />
                    </>
                  ) : (
                    <>
                      {isEn ? 'View All' : 'Lihat Semua'} ({collapsibleItems.length}){' '}
                      <ChevronDown size={14} />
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
