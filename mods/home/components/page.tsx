'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, FolderGit2 } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/common/components/public/ui/button';
import { BackgroundAmbience } from './shared/background-ambience';
import { BentoLeftColumn } from './shared/bento-left-column';
import { BentoCenterColumn, type BentoSection } from './shared/bento-center-column';
import { BentoRightColumn } from './shared/bento-right-column';
import { BentoProjectShowcase } from './shared/bento-project-showcase';
import { useSummary } from '../hooks/use-summary';
import { visitorLogsApi } from '@/mods/admin/services/visitorLogs.service';

export default function Portfolio() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<BentoSection>('beranda');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || process.env.NODE_ENV === 'test') {
      return;
    }
    const trackKey = `qulls_tracked_${pathname || '/'}`;
    if (window.sessionStorage.getItem(trackKey)) {
      return;
    }
    window.sessionStorage.setItem(trackKey, '1');
    void visitorLogsApi
      .track({
        path: pathname || '/',
        referrer: document.referrer || null,
        locale,
      })
      .catch(() => undefined);
  }, [pathname, locale]);

  const {
    profile,
    skills,
    projects,
    experiences,
    education,
    certifications,
    isLoading,
    isError,
    refetch,
  } = useSummary();

  const handleToggleLocale = () => {
    const nextLocale = locale === 'id' ? 'en' : 'id';
    const currentPath = pathname || `/${locale}`;
    const segments = currentPath.split('/');
    if (segments[1] === 'id' || segments[1] === 'en') {
      segments[1] = nextLocale;
      router.push(segments.join('/') || `/${nextLocale}`);
      return;
    }
    router.push(`/${nextLocale}`);
  };

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectId(projectId);
    setActiveSection('proyek');
  };

  const isEn = locale === 'en';
  const showLeftCol = activeSection !== 'proyek';
  const showCenterCol = activeSection !== 'proyek';
  const showProjectShowcase = activeSection === 'proyek';
  const showRightCol = activeSection === 'beranda' || activeSection === 'proyek';
  const isCenterExpanded =
    activeSection === 'tentang' ||
    activeSection === 'pencapaian' ||
    activeSection === 'kontak';

  const initials = profile?.fullName
    ? profile.fullName
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'YA';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#fcfcfc] p-3 font-sans text-slate-800 transition-colors selection:bg-blue-100 selection:text-blue-900 sm:p-4 lg:h-screen lg:overflow-hidden lg:p-5 dark:bg-[#070b14] dark:text-slate-100 dark:selection:bg-blue-900/60 dark:selection:text-blue-100">
        <BackgroundAmbience />

        <main className="relative z-10 mx-auto flex h-full w-full max-w-[1536px] flex-1 flex-col">
          {isError ? (
            <div className="m-auto flex max-w-md flex-col items-center justify-center gap-3 rounded-3xl border border-red-200 bg-white/95 p-8 text-center shadow-sm dark:border-red-900/60 dark:bg-slate-900/95">
              <AlertCircle className="h-6 w-6 text-red-500" />
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                {isEn
                  ? 'Failed to load portfolio data from server.'
                  : 'Gagal memuat data portofolio dari server.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                {isEn ? 'Retry' : 'Coba Lagi'}
              </Button>
            </div>
          ) : (
            <div className="relative grid h-full flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              {/* Left Column: Identity & GitHub/GitLab */}
              {showLeftCol && (
                <BentoLeftColumn
                  profile={profile}
                  projects={projects}
                  locale={locale}
                  isLoading={isLoading}
                />
              )}

              {/* Mini Corner Card Top-Left: Visible in Project Mode (8-col Showcase + 4-col Right) */}
              <AnimatePresence>
                {showProjectShowcase && (
                  <motion.button
                    key="left-mini-corner"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    onClick={() => setActiveSection('beranda')}
                    title={isEn ? 'Back to Profile & Bento' : 'Kembali ke Profil & Beranda'}
                    className="group fixed top-4 left-4 z-30 hidden h-[74px] w-[78px] flex-col items-center justify-center gap-1 rounded-[24px] border border-blue-200 bg-white shadow-lg hover:border-blue-400 hover:bg-blue-50 lg:absolute lg:top-0 lg:left-0 lg:flex dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-blue-500 dark:hover:bg-slate-800"
                  >
                    <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-blue-200 bg-blue-50 font-mono text-xs font-bold text-blue-700 dark:border-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
                      {initials}
                      <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                    </div>
                    <span className="font-mono text-[9px] font-bold tracking-tight text-slate-600 group-hover:text-blue-700 dark:text-slate-300 dark:group-hover:text-blue-300">
                      {isEn ? 'Profile' : 'Profil'}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Center Column: SAO HUD Navigation & Dynamic Content */}
              {showCenterCol && (
                <BentoCenterColumn
                  activeSection={activeSection}
                  onSelectSection={setActiveSection}
                  locale={locale}
                  profile={profile}
                  skills={skills}
                  projects={projects}
                  experiences={experiences}
                  education={education}
                  certifications={certifications}
                  isLoading={isLoading}
                />
              )}

              {/* Project Showcase (8-col with cutout-top-left, side-by-side with 4-col Right Column) */}
              {showProjectShowcase && (
                <BentoProjectShowcase
                  projects={projects}
                  selectedProjectId={selectedProjectId}
                  onSelectProject={setSelectedProjectId}
                  onSelectSection={setActiveSection}
                  locale={locale}
                />
              )}

              {/* Mini Corner Card Top-Right: Visible when Center Column expands to 9 cols */}
              <AnimatePresence>
                {isCenterExpanded && (
                  <motion.button
                    key="right-mini-corner"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    onClick={() => setActiveSection('proyek')}
                    title={isEn ? 'Open Full-Width Projects' : 'Buka Showcase Proyek Full-Width'}
                    className="group fixed top-4 right-4 z-30 hidden h-[74px] w-[78px] flex-col items-center justify-center gap-1 rounded-[24px] border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50 shadow-lg hover:border-blue-400 lg:absolute lg:top-0 lg:right-0 lg:flex dark:border-slate-700/80 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/80 dark:hover:border-blue-500"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-blue-200 bg-blue-100/70 text-blue-700 transition group-hover:scale-110 dark:border-blue-800 dark:bg-blue-950/80 dark:text-blue-300">
                      <FolderGit2 size={16} />
                    </div>
                    <span className="font-mono text-[9px] font-bold tracking-tight text-blue-700 dark:text-blue-300">
                      {isEn ? 'Projects' : 'Proyek'}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Right Column: Stays visible in BOTH Beranda and Project Mode */}
              {showRightCol && (
                <BentoRightColumn
                  onSelectSection={setActiveSection}
                  onSelectProject={handleSelectProject}
                  onToggleLocale={handleToggleLocale}
                  locale={locale}
                  profile={profile}
                  projects={projects}
                  certifications={certifications}
                  education={education}
                  isLoading={isLoading}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </MotionConfig>
  );
}
