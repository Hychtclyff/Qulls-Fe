'use client';

import { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { TechCard } from '../ui/tech-card';
import { Badge } from '@/common/components/public/ui/badge';
import type { SummarySkill } from '../../hooks/use-summary';

const CATEGORY_STYLES: Record<
  string,
  {
    dotColor: string;
    badgeVariant: 'default' | 'secondary' | 'outline' | 'destructive';
    badgeClassName: string;
  }
> = {
  core: {
    dotColor: 'bg-emerald-400',
    badgeVariant: 'outline',
    badgeClassName: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300',
  },
  backend: {
    dotColor: 'bg-emerald-400',
    badgeVariant: 'outline',
    badgeClassName: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300',
  },
  frontend: {
    dotColor: 'bg-blue-400',
    badgeVariant: 'outline',
    badgeClassName: 'border-blue-200 bg-blue-50 text-blue-700 hover:border-blue-300',
  },
  tools: {
    dotColor: 'bg-blue-400',
    badgeVariant: 'outline',
    badgeClassName: 'border-blue-200 bg-blue-50 text-blue-700 hover:border-blue-300',
  },
  default: {
    dotColor: 'bg-slate-400',
    badgeVariant: 'outline',
    badgeClassName: 'border-slate-200 bg-slate-50 text-slate-700',
  },
};

interface TechStackProps {
  skills: SummarySkill[];
  isLoading?: boolean;
}

export const TechStack = ({ skills, isLoading = false }: TechStackProps) => {
  const t = useTranslations();

  const groupedSkills = useMemo(() => {
    if (!skills || skills.length === 0) return [];

    const groups = new Map<string, SummarySkill[]>();
    for (const skill of skills) {
      const key = skill.category || 'Uncategorized';
      const list = groups.get(key) ?? [];
      list.push(skill);
      groups.set(key, list);
    }

    return Array.from(groups.entries()).map(([label, items]) => {
      const style = CATEGORY_STYLES[label.toLowerCase()] ?? CATEGORY_STYLES.default;
      return {
        label,
        ...style,
        items,
      };
    });
  }, [skills]);

  return (
    <TechCard title={t('stack')} icon={Layers} className="md:col-span-6">
      {isLoading ? (
        <div className="space-y-4">
          <div className="h-5 w-32 animate-pulse rounded bg-slate-100" />
          <div className="flex flex-wrap gap-2">
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
            <div className="h-6 w-24 animate-pulse rounded-full bg-slate-100" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
      ) : groupedSkills.length === 0 ? (
        <p className="text-xs text-slate-400">Belum ada data skill.</p>
      ) : (
        <div className="space-y-6">
          {groupedSkills.map((category) => (
            <div key={category.label}>
              <div className="mb-3 flex items-center gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${category.dotColor}`} />
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  {category.label}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {category.items.map((item) => (
                  <Badge
                    key={item.id}
                    variant={category.badgeVariant}
                    className={category.badgeClassName}
                  >
                    {item.name}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </TechCard>
  );
};
