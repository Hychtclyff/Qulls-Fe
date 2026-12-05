'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Github, Gitlab, Mail, MapPin, Shield, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import * as Icons from 'lucide-react';
import { toast } from 'sonner';
import {
  repositoryApi,
  type GithubContributionsResponse,
} from '@/mods/admin/services/repository.service';
import type { SummaryProfile, SummaryProject } from '../../hooks/use-summary';

interface BentoLeftColumnProps {
  profile?: SummaryProfile;
  projects: SummaryProject[];
  locale: string;
  isLoading?: boolean;
}

interface ContributionCell {
  isoDate: string;
  dateLabel: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function formatShortDate(date: Date, isEn: boolean): string {
  return date.toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getMonthLabelsFromCells(cells: ContributionCell[], isEn: boolean): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const cell = cells[i];
    if (!cell?.isoDate) continue;
    const d = new Date(`${cell.isoDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) continue;
    const label = d.toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
      month: 'short',
      timeZone: 'UTC',
    });
    if (!seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }
  return labels;
}

function alignLiveDaysToWeeks(
  days: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[],
  isEn: boolean,
  weeks = 16,
): ContributionCell[] {
  const byDate = new Map(days.map((d) => [d.date.slice(0, 10), d]));
  const lastRaw = days[days.length - 1]?.date.slice(0, 10);
  const endDate = lastRaw ? new Date(`${lastRaw}T00:00:00Z`) : new Date();
  const endDayOfWeek = endDate.getUTCDay(); // 0 = Sun .. 6 = Sat

  // Start on Sunday of (weeks - 1) weeks before endDate's week
  const startDate = new Date(endDate);
  startDate.setUTCDate(endDate.getUTCDate() - endDayOfWeek - (weeks - 1) * 7);

  const totalDays = weeks * 7;
  const cells: ContributionCell[] = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + i);
    const isoDate = d.toISOString().slice(0, 10);
    const found = byDate.get(isoDate);
    cells.push({
      isoDate,
      dateLabel: formatShortDate(d, isEn),
      count: found?.count ?? 0,
      level: found?.level ?? 0,
    });
  }
  return cells;
}

function buildContributionGrid(
  seedOffset: number,
  isEn: boolean,
  weeks = 16,
): ContributionCell[] {
  const cells: ContributionCell[] = [];
  const today = new Date();
  const todayUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const endDayOfWeek = todayUtc.getUTCDay();
  const baseDate = new Date(todayUtc);
  baseDate.setUTCDate(todayUtc.getUTCDate() - endDayOfWeek - (weeks - 1) * 7);

  const totalDays = weeks * 7;

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(baseDate.getTime() + i * 86_400_000);
    const hash = (i * 17 + seedOffset * 31 + (i % 7) * 13) % 19;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    let count = 0;
    if (hash >= 16) {
      level = 4;
      count = 6 + (hash % 4);
    } else if (hash >= 12) {
      level = 3;
      count = 4 + (hash % 2);
    } else if (hash >= 8) {
      level = 2;
      count = 2 + (hash % 2);
    } else if (hash >= 4) {
      level = 1;
      count = 1;
    }

    cells.push({
      isoDate: d.toISOString().slice(0, 10),
      dateLabel: formatShortDate(d, isEn),
      count,
      level,
    });
  }
  return cells;
}

const GITHUB_COLOR_MAP: Record<number, string> = {
  0: 'bg-slate-100 hover:ring-blue-300 dark:bg-slate-800 dark:hover:ring-blue-500',
  1: 'bg-blue-200 hover:ring-blue-400 dark:bg-blue-900/70 dark:hover:ring-blue-400',
  2: 'bg-blue-400 hover:ring-blue-500 dark:bg-blue-700 dark:hover:ring-blue-400',
  3: 'bg-blue-600 hover:ring-blue-700 dark:bg-blue-500 dark:hover:ring-blue-300',
  4: 'bg-indigo-700 hover:ring-indigo-800 dark:bg-indigo-400 dark:hover:ring-indigo-300',
};

const GITLAB_COLOR_MAP: Record<number, string> = {
  0: 'bg-slate-100 hover:ring-orange-300 dark:bg-slate-800 dark:hover:ring-orange-500',
  1: 'bg-orange-200 hover:ring-orange-400 dark:bg-orange-950/80 dark:hover:ring-orange-400',
  2: 'bg-orange-400 hover:ring-orange-500 dark:bg-orange-700 dark:hover:ring-orange-400',
  3: 'bg-orange-500 hover:ring-orange-600 dark:bg-orange-500 dark:hover:ring-orange-300',
  4: 'bg-amber-600 hover:ring-amber-700 dark:bg-amber-400 dark:hover:ring-amber-300',
};

export const BentoLeftColumn = ({
  profile,
  projects,
  locale,
  isLoading = false,
}: BentoLeftColumnProps) => {
  const isEn = locale === 'en';
  const [githubHover, setGithubHover] = useState<string | null>(null);
  const [gitlabHover, setGitlabHover] = useState<string | null>(null);
  const [liveGithub, setLiveGithub] = useState<GithubContributionsResponse | null>(null);
  const [liveGitlab, setLiveGitlab] = useState<GithubContributionsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    repositoryApi
      .getContributions()
      .then((res) => {
        if (!cancelled && res.source === 'github' && res.days.length > 0) {
          setLiveGithub(res);
        }
      })
      .catch(() => {
        // Fallback silently to deterministic grid
      });
    repositoryApi
      .getGitlabContributions()
      .then((res) => {
        if (!cancelled && res.source === 'gitlab' && res.days.length > 0) {
          setLiveGitlab(res);
        }
      })
      .catch(() => {
        // Fallback silently to deterministic grid
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fallbackGithubCells = useMemo(
    () => buildContributionGrid(3, isEn, 16),
    [isEn],
  );
  const githubCells = useMemo(() => {
    if (liveGithub?.source === 'github' && liveGithub.days.length > 0) {
      return alignLiveDaysToWeeks(liveGithub.days, isEn, 16);
    }
    return fallbackGithubCells;
  }, [liveGithub, fallbackGithubCells, isEn]);

  const fallbackGitlabCells = useMemo(
    () => buildContributionGrid(7, isEn, 16),
    [isEn],
  );
  const gitlabCells = useMemo(() => {
    if (liveGitlab?.source === 'gitlab' && liveGitlab.days.length > 0) {
      return alignLiveDaysToWeeks(liveGitlab.days, isEn, 16);
    }
    return fallbackGitlabCells;
  }, [liveGitlab, fallbackGitlabCells, isEn]);

  const githubMonths = useMemo(
    () => getMonthLabelsFromCells(githubCells, isEn),
    [githubCells, isEn],
  );
  const gitlabMonths = useMemo(
    () => getMonthLabelsFromCells(gitlabCells, isEn),
    [gitlabCells, isEn],
  );

  const githubTotalCommits = useMemo(() => {
    if (liveGithub?.source === 'github' && liveGithub.totalContributions > 0) {
      return liveGithub.totalContributions;
    }
    return githubCells.reduce((sum, c) => sum + c.count, 0);
  }, [liveGithub, githubCells]);
  const gitlabTotalCommits = useMemo(() => {
    if (liveGitlab?.source === 'gitlab' && liveGitlab.totalContributions > 0) {
      return liveGitlab.totalContributions;
    }
    return gitlabCells.reduce((sum, c) => sum + c.count, 0);
  }, [liveGitlab, gitlabCells]);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success(isEn ? 'Email copied to clipboard' : 'Email berhasil disalin');
    } catch {
      toast.error(isEn ? 'Failed to copy email' : 'Gagal menyalin email');
    }
  };

  if (isLoading || !profile) {
    return (
      <div className="flex flex-col gap-4 lg:col-span-3">
        <div className="h-[400px] animate-pulse rounded-[26px] bg-slate-100" />
        <div className="h-60 flex-1 animate-pulse rounded-[26px] bg-slate-100" />
      </div>
    );
  }

  const roleText = isEn ? profile.roleEn : profile.roleId;
  const initials = profile.fullName
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      className="flex h-full min-h-0 flex-col gap-3.5 lg:col-span-3"
    >
      {/* Card 1: Creative Cyber-HUD Photo Profile & Identity */}
      <div className="group relative flex shrink-0 flex-col rounded-[26px] border border-slate-200/80 bg-white/95 p-3 shadow-sm transition-all duration-300 hover:border-blue-400/70 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-blue-500/60">
        <div className="relative h-80 overflow-hidden rounded-[20px] border border-slate-200/70 bg-gradient-to-br from-slate-100 via-blue-50/70 to-indigo-100/70 sm:h-96 lg:h-[380px] dark:border-slate-800 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/70">
          {/* Subtle Cyber Dot Matrix */}
          <div
            className="absolute inset-0 opacity-35 dark:opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />

          {/* Orbital Ambient Aura behind Portrait */}
          <div className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-indigo-400/25 blur-2xl transition-transform duration-700 group-hover:scale-125 dark:bg-indigo-500/20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-16 mx-auto h-44 w-44 rounded-full bg-cyan-400/25 blur-2xl transition-transform duration-700 group-hover:scale-110 dark:bg-blue-500/20" />

          {profile.imageUrl ? (
            <Image
              src={profile.imageUrl}
              alt={profile.fullName}
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-5xl font-extrabold tracking-tight text-slate-300 dark:text-slate-700">
              {initials}
            </div>
          )}

          {/* Diagonal Light Sheen Sweep on Hover */}
          <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] transition-transform duration-1000 ease-out group-hover:translate-x-[180%]" />

          {/* Depth Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/20 to-slate-950/15" />

          {/* HUD Corner Reticles */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 rounded-tl-md border-t-2 border-l-2 border-blue-400/70 transition-colors group-hover:border-cyan-300" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 rounded-tr-md border-t-2 border-r-2 border-blue-400/70 transition-colors group-hover:border-cyan-300" />

          {/* Top SAO HUD Tag */}
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 font-mono text-[9px] font-bold tracking-wider text-slate-800 uppercase shadow-xs dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            SYSTEM: ONLINE
          </div>

          {profile.level && (
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1 rounded-full border border-blue-200/80 bg-gradient-to-r from-blue-50 to-indigo-50 px-2.5 py-1 font-mono text-[9px] font-bold text-blue-700 shadow-xs dark:border-blue-800 dark:from-blue-950/90 dark:to-indigo-950/90 dark:text-blue-300">
              <Sparkles size={10} className="text-amber-500" />
              {profile.level}
            </div>
          )}

          {/* Floating Identity Card */}
          <div className="relative z-10 flex h-full flex-col justify-end p-3">
            <div className="relative overflow-hidden rounded-2xl border border-white/75 bg-white/95 p-3 shadow-xl dark:border-slate-700/80 dark:bg-slate-900/95">
              {/* Top Gradient Accent Bar */}
              <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400" />

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <h2 className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  {profile.fullName}
                </h2>
                <span className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <Shield size={9} />
                  {roleText.split(' ')[0]}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                <span className="flex min-w-0 items-center gap-1 truncate">
                  <MapPin size={10} className="shrink-0 text-blue-500" />
                  <span className="truncate">{profile.location ?? 'Indonesia'}</span>
                </span>
                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {projects.length} {isEn ? 'Projects' : 'Proyek'}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(profile.email)}
                    title={profile.email}
                    aria-label="Copy Email"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                  >
                    <Mail size={13} />
                  </button>
                  {profile.socialLinks.map((social) => {
                    const LucideIcon = Icons[social.iconName as keyof typeof Icons];
                    const IconComponent = (LucideIcon || Icons.Link) as React.ElementType;
                    return (
                      <a
                        key={social.id}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.name}
                        title={social.name}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                      >
                        <IconComponent size={13} />
                      </a>
                    );
                  })}
                </div>

                {profile.cvUrl && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <Download size={10} />
                    CV
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Interactive Dual Contribution Calendar (GitHub & GitLab) */}
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/95 p-3 shadow-sm transition-shadow duration-200 hover:border-blue-300/70 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-blue-500/60">
        {/* GitHub Calendar */}
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Github size={13} className="text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">GitHub</span>
              <span className="font-mono text-[9px] text-slate-400">
                {liveGithub?.username ? `@${liveGithub.username}` : '@Hychtclyff'}
              </span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-blue-600 dark:text-blue-400">
              {githubTotalCommits} commits • {projects.length} repos
            </span>
          </div>

          <div className="flex items-center justify-between pl-5 pr-0.5 font-mono text-[8px] text-slate-400">
            {githubMonths.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>

          <div className="flex items-stretch gap-1">
            <div className="flex shrink-0 flex-col justify-between py-0.5 font-mono text-[7px] leading-none text-slate-400 select-none">
              <span>{isEn ? 'Sun' : 'Min'}</span>
              <span>{isEn ? 'Tue' : 'Sel'}</span>
              <span>{isEn ? 'Thu' : 'Kam'}</span>
              <span>{isEn ? 'Sat' : 'Sab'}</span>
            </div>
            <div
              onMouseLeave={() => setGithubHover(null)}
              className="grid flex-1 grid-flow-col grid-rows-7 gap-[2px] py-0.5"
            >
              {githubCells.map((cell, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${cell.count} commits on ${cell.dateLabel}`}
                  onMouseEnter={() =>
                    setGithubHover(`${cell.count} commits • ${cell.dateLabel}`)
                  }
                  onFocus={() =>
                    setGithubHover(`${cell.count} commits • ${cell.dateLabel}`)
                  }
                  className={`h-2 w-full rounded-[2px] transition-transform hover:scale-125 hover:ring-1 ${
                    GITHUB_COLOR_MAP[cell.level]
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/70 pt-1 font-mono text-[8.5px] dark:border-slate-800">
            <span className="truncate text-slate-500 dark:text-slate-400">
              {githubHover ??
                (isEn ? 'Hover GitHub date for details' : 'Hover tanggal GitHub')}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={`h-1.5 w-1.5 rounded-[1px] ${GITHUB_COLOR_MAP[lvl].split(' ')[0]}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* GitLab Calendar */}
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Gitlab size={13} className="text-orange-500" />
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">GitLab</span>
              <span className="font-mono text-[9px] text-slate-400">
                {liveGitlab?.username ? `@${liveGitlab.username}` : 'Enterprise'}
              </span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-orange-600 dark:text-orange-400">
              {gitlabTotalCommits} commits
            </span>
          </div>

          <div className="flex items-center justify-between pl-5 pr-0.5 font-mono text-[8px] text-slate-400">
            {gitlabMonths.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>

          <div className="flex items-stretch gap-1">
            <div className="flex shrink-0 flex-col justify-between py-0.5 font-mono text-[7px] leading-none text-slate-400 select-none">
              <span>{isEn ? 'Sun' : 'Min'}</span>
              <span>{isEn ? 'Tue' : 'Sel'}</span>
              <span>{isEn ? 'Thu' : 'Kam'}</span>
              <span>{isEn ? 'Sat' : 'Sab'}</span>
            </div>
            <div
              onMouseLeave={() => setGitlabHover(null)}
              className="grid flex-1 grid-flow-col grid-rows-7 gap-[2px] py-0.5"
            >
              {gitlabCells.map((cell, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${cell.count} commits on ${cell.dateLabel}`}
                  onMouseEnter={() =>
                    setGitlabHover(`${cell.count} commits • ${cell.dateLabel}`)
                  }
                  onFocus={() =>
                    setGitlabHover(`${cell.count} commits • ${cell.dateLabel}`)
                  }
                  className={`h-2 w-full rounded-[2px] transition-transform hover:scale-125 hover:ring-1 ${
                    GITLAB_COLOR_MAP[cell.level]
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/70 pt-1 font-mono text-[8.5px] dark:border-slate-800">
            <span className="truncate text-slate-500 dark:text-slate-400">
              {gitlabHover ??
                (isEn ? 'Hover GitLab date for details' : 'Hover tanggal GitLab')}
            </span>
            <div className="flex shrink-0 items-center gap-1">
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={`h-1.5 w-1.5 rounded-[1px] ${GITLAB_COLOR_MAP[lvl].split(' ')[0]}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
