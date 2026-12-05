'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Hash,
  Home,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { contactApi } from '@/mods/admin/services/contact.service';
import type {
  SummaryCertification,
  SummaryEducation,
  SummaryExperience,
  SummaryProfile,
  SummaryProject,
  SummarySkill,
} from '../../hooks/use-summary';

export type BentoSection = 'beranda' | 'tentang' | 'pencapaian' | 'kontak' | 'proyek';

interface BentoCenterColumnProps {
  activeSection: BentoSection;
  onSelectSection: (section: BentoSection) => void;
  locale: string;
  profile?: SummaryProfile;
  skills: SummarySkill[];
  projects: SummaryProject[];
  experiences: SummaryExperience[];
  education: SummaryEducation[];
  certifications: SummaryCertification[];
  isLoading?: boolean;
}

export const BentoCenterColumn = ({
  activeSection,
  onSelectSection,
  locale,
  profile,
  skills,
  projects,
  experiences,
  education,
  certifications,
  isLoading = false,
}: BentoCenterColumnProps) => {
  const t = useTranslations();
  const isEn = locale === 'en';
  const [selectedSkillCat, setSelectedSkillCat] = useState<string>('ALL');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const skillCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const skill of skills) {
      const cat = skill.category || 'Other';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedSkillCat === 'ALL') return skills;
    return skills.filter((s) => (s.category || 'Other') === selectedSkillCat);
  }, [skills, selectedSkillCat]);

  const isExpanded =
    activeSection === 'tentang' ||
    activeSection === 'pencapaian' ||
    activeSection === 'kontak';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(isEn ? 'Portfolio link copied' : 'Tautan portofolio disalin');
    } catch {
      toast.error(isEn ? 'Failed to copy link' : 'Gagal menyalin tautan');
    }
  };

  const handleSendDirectMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = contactName.trim();
    const trimmedEmail = contactEmail.trim();
    const trimmedMessage = contactMessage.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      toast.error(
        isEn
          ? 'Please fill in your name, email, and message.'
          : 'Harap lengkapi nama, email, dan pesan Anda.',
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      toast.error(isEn ? 'Please enter a valid email address.' : 'Format email tidak valid.');
      return;
    }

    setIsSendingMessage(true);
    try {
      await contactApi.send({
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      });
      toast.success(
        isEn
          ? 'Your message has been delivered to the admin inbox!'
          : 'Pesan Anda berhasil terkirim ke inbox admin!',
      );
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    } catch {
      toast.error(
        isEn
          ? 'Failed to send message. Please try again.'
          : 'Gagal mengirim pesan. Silakan coba lagi.',
      );
    } finally {
      setIsSendingMessage(false);
    }
  };

  if (isLoading || !profile) {
    return (
      <div className="h-[540px] animate-pulse rounded-[28px] bg-slate-100 lg:col-span-5 lg:h-full" />
    );
  }

  const roleText = isEn ? profile.roleEn : profile.roleId;
  const aboutText = (isEn ? profile.aboutEn : profile.aboutId) ?? '';

  const navItems: { id: BentoSection; label: string; icon: typeof Home }[] = [
    { id: 'beranda', label: isEn ? 'Home' : 'Beranda', icon: Home },
    { id: 'tentang', label: isEn ? 'About' : 'Tentang', icon: User },
    { id: 'pencapaian', label: isEn ? 'Achievements' : 'Pencapaian', icon: Award },
    { id: 'kontak', label: isEn ? 'Contact' : 'Kontak', icon: Mail },
  ];

  const sectionBadgeMap: Record<BentoSection, string> = {
    beranda: isEn ? 'Home • Summary & Skills' : 'Beranda • Ringkasan & Keahlian',
    tentang: isEn ? 'About • Bio, Career & Education' : 'Tentang • Profil, Karir & Pendidikan',
    pencapaian: isEn
      ? 'Achievements • Certifications & Training'
      : 'Pencapaian • Sertifikasi & Pelatihan',
    kontak: isEn ? 'Connect • Direct Contact' : 'Kontak • Kolaborasi & Tautan',
    proyek: isEn ? 'Projects' : 'Proyek',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      style={
        isExpanded
          ? {
              filter: 'drop-shadow(0 6px 18px rgba(15, 23, 42, 0.06))',
              transform: 'translateZ(0)',
            }
          : undefined
      }
      className={`flex min-h-[460px] lg:h-full lg:min-h-0 ${
        isExpanded ? 'lg:col-span-9' : 'lg:col-span-5'
      }`}
    >
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] bg-white/95 dark:bg-slate-900/95 ${
          isExpanded
            ? 'cutout-top-right'
            : 'border border-slate-200/80 shadow-sm dark:border-slate-800'
        }`}
      >
        {/* Subtle SAO Grid + Light Gradient + Crystal Watermark */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-50/70 via-white/80 to-blue-50/40 dark:from-slate-950/70 dark:via-slate-900/80 dark:to-indigo-950/40" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] opacity-[0.025] dark:opacity-[0.06]" />
        <svg
          viewBox="0 0 180 180"
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-6 h-56 w-56 text-blue-600 opacity-[0.055] dark:text-blue-400 dark:opacity-[0.08]"
        >
          <polygon
            points="90,10 164,90 90,170 16,90"
            fill="currentColor"
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <polygon
            points="90,34 140,90 90,146 40,90"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <line x1="90" y1="10" x2="90" y2="170" stroke="currentColor" strokeWidth="1" />
          <line x1="16" y1="90" x2="164" y2="90" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Top HUD Bar */}
        <div
          className={`relative z-10 flex shrink-0 items-center justify-between gap-1.5 px-3 py-3 transition-colors duration-150 sm:gap-2 sm:p-4 ${
            isExpanded
              ? 'border-b border-slate-200/90 lg:min-h-[84px] lg:pr-32 dark:border-slate-800'
              : 'border-b border-slate-100/80 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => onSelectSection('pencapaian')}
              title={roleText}
              aria-label="System Architecture"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-blue-600 shadow-xs transition hover:border-blue-300 hover:bg-blue-50 sm:h-9 sm:w-9 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:border-blue-500"
            >
              <Cpu size={15} />
            </button>
            <button
              type="button"
              onClick={() => toast.success(t('hero.status'))}
              title={t('hero.status')}
              aria-label="Availability Status"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50/90 text-emerald-600 shadow-xs transition hover:bg-emerald-100 sm:flex dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-400"
            >
              <ShieldCheck size={16} />
            </button>
          </div>

          {/* Horizontal Pill Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-50/90 p-1 shadow-xs sm:gap-1 dark:border-slate-700/80 dark:bg-slate-950/80"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors sm:px-3 ${
                    active
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bento-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-sm"
                    />
                  )}
                  <item.icon size={14} className="relative z-10" />
                  <span className="relative z-10 hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              title={isEn ? 'Copy Portfolio Link' : 'Salin Link Portofolio'}
              aria-label="Share Portfolio"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-blue-300 hover:text-blue-600 sm:h-9 sm:w-9 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
            >
              <Send size={14} />
            </button>
          </div>
        </div>

        {/* Dynamic Body — Snappy Non-Blocking Transition */}
        <div className="custom-scrollbar relative z-10 flex min-h-0 flex-1 flex-col justify-start overflow-y-auto px-5 py-5 sm:px-7">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="flex flex-col"
          >
              {activeSection === 'beranda' && (
                <div className="space-y-5">
                  {/* Summary */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>
                        • {isEn ? 'Based in' : 'Berdomisili di'}{' '}
                        {profile.location ?? 'Jakarta Selatan, DKI Jakarta'}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="font-semibold text-emerald-600">
                        {isEn ? 'Open to Collaborate' : 'Terbuka untuk Kolaborasi'}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {aboutText || `${profile.fullName} — ${roleText}`}
                    </p>
                  </div>

                  {/* Fokus Utama — Editorial List Tanpa Card */}
                  <div className="space-y-2 border-l-2 border-blue-200 pl-3.5 text-xs text-slate-600 dark:border-blue-800 dark:text-slate-400">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {isEn ? 'Enterprise Systems & ERP:' : 'Sistem Enterprise & ERP:'}
                        </strong>{' '}
                        {isEn
                          ? 'Vendor Management (eProcureMIND), SAP Business Partner & PostgreSQL Master-Slave.'
                          : 'Platform e-Procurement (eProcureMIND), integrasi SAP ERP & database Master-Slave.'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {isEn ? 'Full-Stack Web:' : 'Full-Stack Web:'}
                        </strong>{' '}
                        {isEn
                          ? 'End-to-end TypeScript, React/Next.js, Node.js/Fastify, and PHP/Laravel.'
                          : 'Pengembangan end-to-end dengan TypeScript, React/Next.js, Node.js, dan PHP/Laravel.'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {isEn ? 'Security & DevOps:' : 'Keamanan & DevOps:'}
                        </strong>{' '}
                        {isEn
                          ? 'BNSP Junior Cyber Security certified, RBAC, SQL remediation, and Docker deployment.'
                          : 'Sertifikasi BNSP Junior Cyber Security, RBAC, remediasi SQL, serta deployment Docker.'}
                      </span>
                    </div>
                  </div>

                  <hr className="border-slate-200/80 dark:border-slate-800" />

                  {/* Keahlian & Tools + Filter Kategori */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                        <span className="font-mono text-blue-600 dark:text-blue-400">&lt;/&gt;</span>
                        {isEn ? 'Skills & Tech Stack' : 'Keahlian & Tech Stack'}
                      </h3>
                      <span className="text-[10px] text-slate-400">
                        {isEn ? 'Filter category' : 'Filter kategori'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedSkillCat('ALL')}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                          selectedSkillCat === 'ALL'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{isEn ? 'All' : 'Semua'}</span>
                        <span
                          className={`rounded-full px-1 font-mono text-[9px] ${
                            selectedSkillCat === 'ALL' ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700'
                          }`}
                        >
                          {skills.length}
                        </span>
                      </button>

                      {skillCategories.map(([category, count]) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setSelectedSkillCat(category)}
                          className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium transition ${
                            selectedSkillCat === category
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          <span>{category}</span>
                          <span
                            className={`rounded-full px-1 font-mono text-[9px] ${
                              selectedSkillCat === category ? 'bg-white/20' : 'bg-slate-200/80 dark:bg-slate-700'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {filteredSkills.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          {isEn ? 'No skills added yet.' : 'Belum ada data skill.'}
                        </p>
                      ) : (
                        filteredSkills.map((skill) => (
                          <Badge
                            key={skill.id}
                            variant="outline"
                            className="border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-slate-800 dark:hover:text-blue-300"
                          >
                            {skill.name}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'tentang' && (
                <div className="space-y-6">
                  {/* Siapa Saya — Editorial Tanpa Card */}
                  <section className="space-y-3">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                      <User size={13} />
                      {isEn ? 'Detailed Bio' : 'Siapa Saya'}
                    </h3>
                    <div className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {aboutText && <p className="text-slate-700 dark:text-slate-200">{aboutText}</p>}
                      <p>
                        {isEn
                          ? 'Originally from Sumatra (Bukittinggi & Jambi) and currently based in South Jakarta. Graduated with a Bachelor degree in 3.9 years from Universitas Jambi, focusing on practical solutions, clean architecture, and production reliability—from building apps from scratch to mid-project troubleshooting.'
                          : 'Berasal dari Sumatra (Bukittinggi & Jambi) dan kini berdomisili di Jakarta Selatan. Menyelesaikan studi Sarjana (S1) dalam 3,9 tahun di Universitas Jambi dengan fokus pada solusi praktis, kode terstruktur, keandalan sistem produksi, serta minat pada web security, otomasi AI, dan infrastruktur server mandiri.'}
                      </p>
                    </div>

                    {/* Ringkasan Cepat 3 Kolom Tanpa Card */}
                    <div className="grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-3 sm:grid-cols-3">
                      <div>
                        <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                          {isEn ? 'Base Location' : 'Domisili'}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {profile.location ?? 'Jakarta Selatan, Indonesia'}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                          {isEn ? 'Track Record' : 'Rekam Jejak'}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {projects.length} {isEn ? 'Projects' : 'Proyek'} • {experiences.length}{' '}
                          {isEn ? 'Roles' : 'Pengalaman'}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                          {isEn ? 'Work Mode' : 'Model Kerja'}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-emerald-600">
                          Onsite / Hybrid / Remote
                        </p>
                      </div>
                    </div>
                  </section>

                  <hr className="border-slate-200/80" />

                  {/* Pengalaman Karir — Timeline Bersih Tanpa Card */}
                  <section className="space-y-4">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-slate-800 uppercase dark:text-slate-200">
                      <Briefcase size={13} className="text-blue-600 dark:text-blue-400" />
                      {t('career')}
                    </h3>
                    {experiences.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        {isEn ? 'No experiences yet.' : 'Belum ada pengalaman kerja.'}
                      </p>
                    ) : (
                      <div className="space-y-5 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
                        {experiences.map((exp) => (
                          <div key={exp.id} className="relative flex items-start gap-3.5">
                            <span className="absolute top-2 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-600 shadow-xs dark:border-slate-900" />
                            {/* Space Gambar / Logo Perusahaan */}
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-blue-50/60 sm:h-16 sm:w-16 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
                              {exp.logoUrl ? (
                                <Image
                                  src={exp.logoUrl}
                                  alt={exp.company}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:12px_12px] text-blue-600 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] dark:text-blue-400">
                                  <Briefcase size={18} />
                                  <span className="font-mono text-[8px] font-bold text-slate-400 uppercase">
                                    Career
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <div>
                                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                    {isEn ? exp.roleEn : exp.roleId}
                                  </h4>
                                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                    {exp.company}
                                    {exp.jobType ? ` • ${exp.jobType}` : ''}
                                  </p>
                                </div>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {exp.period}
                                </span>
                              </div>
                              {(isEn ? exp.descEn : exp.descId) && (
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                  {isEn ? exp.descEn : exp.descId}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <hr className="border-slate-200/80 dark:border-slate-800" />

                  {/* Riwayat Pendidikan — Daftar Bersih Tanpa Card */}
                  <section className="space-y-3">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-slate-800 uppercase dark:text-slate-200">
                      <GraduationCap size={14} className="text-blue-600 dark:text-blue-400" />
                      {t('edu')}
                    </h3>
                    {education.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        {isEn ? 'No education entries yet.' : 'Belum ada data pendidikan.'}
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {education.map((edu) => (
                          <div
                            key={edu.id}
                            className="flex items-start gap-3.5"
                          >
                            {/* Space Gambar / Logo Kampus */}
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-indigo-50/60 sm:h-16 sm:w-16 dark:border-slate-700 dark:from-slate-800 dark:to-indigo-950/60">
                              {edu.logoUrl ? (
                                <Image
                                  src={edu.logoUrl}
                                  alt={edu.school}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:12px_12px] text-indigo-600 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] dark:text-indigo-400">
                                  <GraduationCap size={19} />
                                  <span className="font-mono text-[8px] font-bold text-slate-400 uppercase">
                                    Campus
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                  {isEn ? edu.degreeEn : edu.degreeId} —{' '}
                                  <span className="text-blue-600 dark:text-blue-400">{edu.school}</span>
                                </h4>
                                {(isEn ? edu.descEn : edu.descId) && (
                                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {isEn ? edu.descEn : edu.descId}
                                  </p>
                                )}
                                {edu.researchUrl && (
                                  <a
                                    href={edu.researchUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                  >
                                    {isEn ? 'View Publication' : 'Lihat Publikasi'}
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                              </div>
                              {edu.period && (
                                <span className="font-mono text-[11px] text-slate-400">
                                  {edu.period}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <hr className="border-slate-200/80 dark:border-slate-800" />

                  {/* Bahasa & Area Fokus — Editorial 2 Kolom */}
                  <section className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Languages' : 'Bahasa'}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-slate-100">Indonesia</strong> (Native) •{' '}
                        <strong className="text-slate-900 dark:text-slate-100">English</strong> (Technical & Professional)
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Current Exploration' : 'Area Eksplorasi'}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300">
                        {isEn
                          ? 'Web Security Hardening, AI Workflow Automation & Self-Hosted Infrastructure (Proxmox/Docker).'
                          : 'Penguatan Web Security, Otomasi AI & Infrastruktur Server Mandiri (Proxmox/Docker).'}
                      </p>
                    </div>
                  </section>
                </div>
              )}

              {activeSection === 'pencapaian' && (
                <div className="space-y-5">
                  {/* Ringkasan Kredensial — Editorial Strip Tanpa Card */}
                  <div className="grid grid-cols-1 gap-3 border-b border-slate-200/80 pb-4 sm:grid-cols-3 dark:border-slate-800">
                    <div>
                      <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                        {isEn ? 'Academic Distinction' : 'Predikat Akademik'}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                        Cum Laude (3.87/4.00)
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn ? 'Graduated in 3.9 years' : 'Lulus dalam 3,9 tahun'}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                        {isEn ? 'National Certification' : 'Sertifikasi Nasional'}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-blue-600 dark:text-blue-400">
                        BNSP Junior Cyber Security
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isEn ? 'Official Competency' : 'Kompetensi Resmi Negara'}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                        {isEn ? 'Enterprise Delivery' : 'Kontribusi Enterprise'}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        57+ {isEn ? 'Tickets Resolved' : 'Tiket Terselesaikan'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        eProcureMIND & SENTINEL
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-slate-800 uppercase dark:text-slate-200">
                      <Shield size={14} className="text-blue-600 dark:text-blue-400" />
                      {isEn
                        ? 'Certifications & Official Training'
                        : 'Sertifikasi & Pelatihan Resmi'}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-400">
                      {certifications.length} {isEn ? 'items' : 'sertifikat'}
                    </span>
                  </div>

                  {certifications.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      {isEn ? 'No certifications yet.' : 'Belum ada sertifikasi.'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {certifications.map((cert) => (
                        <div
                          key={cert.id}
                          className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all hover:border-blue-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-blue-500/60"
                        >
                          {/* Space Gambar Sertifikasi */}
                          <div className="relative h-36 w-full overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-slate-100 via-blue-50/50 to-indigo-50/60 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60">
                            {cert.imageUrl ? (
                              cert.imageUrl.toLowerCase().endsWith('.pdf') ? (
                                <a
                                  href={cert.imageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-red-600 transition hover:bg-red-50/40 dark:text-red-400"
                                >
                                  <FileText size={26} />
                                  <span className="font-mono text-[10px] font-semibold">
                                    {isEn ? 'Open PDF Certificate' : 'Buka Sertifikat PDF'}
                                  </span>
                                </a>
                              ) : (
                                <Image
                                  src={cert.imageUrl}
                                  alt={cert.name}
                                  fill
                                  sizes="(max-width: 768px) 100vw, 420px"
                                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              )
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:18px_18px] text-slate-400 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)]">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200/80 bg-white/90 text-blue-600 shadow-xs dark:border-blue-800 dark:bg-slate-900 dark:text-blue-400">
                                  <Award size={22} />
                                </div>
                                <span className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                  {isEn ? 'Certificate Preview' : 'Pratinjau Sertifikat'}
                                </span>
                              </div>
                            )}

                            <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                              <span className="truncate rounded-full border border-slate-200/80 bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-blue-600 uppercase backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90 dark:text-blue-400">
                                {cert.issuer}
                              </span>
                              {cert.year && (
                                <span className="rounded-full border border-slate-200/80 bg-white/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
                                  {cert.year}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Detail Sertifikasi */}
                          <div className="flex flex-1 flex-col justify-between p-4">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {cert.name}
                              </h4>
                              {(isEn ? cert.descEn : cert.descId) && (
                                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                  {isEn ? cert.descEn : cert.descId}
                                </p>
                              )}
                            </div>
                            {cert.credentialId && (
                              <p className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-400 dark:border-slate-800">
                                <Hash size={10} /> {cert.credentialId}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeSection === 'kontak' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                      {t('connect.title')}
                    </p>
                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                      {isEn
                        ? "Let's build something reliable together."
                        : 'Mari berkolaborasi membangun sistem yang andal.'}
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {isEn
                        ? 'Open for Full-Stack Web Developer roles, enterprise backend & SAP ERP integrations, or web security hardening collaborations. Feel free to reach out directly via email or connected platforms below.'
                        : 'Terbuka untuk peluang Full-Stack Web Developer, pengembangan sistem enterprise & integrasi SAP ERP, maupun kolaborasi penguatan keamanan aplikasi web. Silakan hubungi langsung melalui email atau tautan platform di bawah.'}
                    </p>
                  </div>

                  <hr className="border-slate-200/80 dark:border-slate-800" />

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* Kolom Kiri: Info Kontak & Ketersediaan */}
                    <div className="space-y-3 text-sm">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Direct Channels' : 'Saluran Langsung'}
                      </p>
                      <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                        <Mail size={16} className="shrink-0 text-blue-600 dark:text-blue-400" />
                        <a
                          href={`mailto:${profile.email}`}
                          className="font-semibold hover:text-blue-600 hover:underline dark:hover:text-blue-400"
                        >
                          {profile.email}
                        </a>
                      </div>
                      {profile.location && (
                        <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                          <MapPin size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{profile.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                        <Globe size={16} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
                        <span>
                          {isEn
                            ? 'Available: Onsite (Jabodetabek) / Hybrid / Remote'
                            : 'Tersedia: Onsite (Jabodetabek) / Hybrid / Remote'}
                        </span>
                      </div>
                    </div>

                    {/* Kolom Kanan: Fokus Kolaborasi & Aksi */}
                    <div className="space-y-3">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Collaboration Topics' : 'Topik Kolaborasi'}
                      </p>
                      <ul className="space-y-1.5 border-l-2 border-slate-200 pl-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                        <li>
                          {isEn
                            ? 'Full-Stack Web Development (Next.js, React, Fastify, Laravel)'
                            : 'Pengembangan Web Full-Stack (Next.js, React, Fastify, Laravel)'}
                        </li>
                        <li>
                          {isEn
                            ? 'Enterprise System Maintenance, SQL Tuning & API Integration'
                            : 'Pemeliharaan Sistem Enterprise, Optimasi SQL & Integrasi API'}
                        </li>
                        <li>
                          {isEn
                            ? 'Web Security Audit, RBAC & Docker/VPS Deployment'
                            : 'Audit Keamanan Web, RBAC & Deployment Docker/VPS'}
                        </li>
                      </ul>
                    </div>
                  </div>

                  <hr className="border-slate-200/80 dark:border-slate-800" />

                  {/* Social Media Cards (GitHub, LinkedIn, Instagram, dll.) */}
                  {profile.socialLinks.length > 0 && (
                    <div className="space-y-3">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Social Media & Platforms' : 'Sosial Media & Platform'}
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {profile.socialLinks.map((social) => {
                          const key = (social.iconName || social.name).toLowerCase();
                          const SocialIcon = key.includes('github')
                            ? Github
                            : key.includes('linkedin')
                              ? Linkedin
                              : key.includes('instagram')
                                ? Instagram
                                : Globe;
                          const accentColor = social.bgColor || '#2563eb';
                          const handleText = social.handle
                            ? social.handle.startsWith('@')
                              ? social.handle
                              : `@${social.handle}`
                            : social.name;

                          return (
                            <a
                              key={social.id}
                              href={social.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-blue-500/60 dark:hover:bg-slate-900"
                            >
                              <div
                                style={{ backgroundColor: accentColor }}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs transition-transform group-hover:scale-105"
                              >
                                <SocialIcon size={18} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                                    {social.name}
                                  </span>
                                  <ExternalLink
                                    size={12}
                                    className="shrink-0 text-slate-400 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
                                  />
                                </div>
                                <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                  {handleText}
                                </p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Pesan Langsung dari Web Portfolio */}
                  <form onSubmit={handleSendDirectMessage} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {isEn ? 'Direct Message' : 'Kirim Pesan Langsung'}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {isEn ? 'Replies via email' : 'Dibalas via email'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label
                          htmlFor="contact-name"
                          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {isEn ? 'Name' : 'Nama'}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={isEn ? 'Your full name' : 'Nama lengkap Anda'}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:ring-blue-950"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="contact-email"
                          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="nama@email.com"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:ring-blue-950"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="contact-message"
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {isEn ? 'Message' : 'Pesan'}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={
                          isEn
                            ? 'Write your project inquiry, collaboration idea, or message...'
                            : 'Tulis kebutuhan proyek, ide kolaborasi, atau pesan Anda...'
                        }
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:outline-none dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:ring-blue-950"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={isSendingMessage}
                        className="rounded-full bg-blue-600 hover:bg-blue-700"
                      >
                        <Send size={13} className="mr-1.5" />
                        {isSendingMessage
                          ? isEn
                            ? 'Sending...'
                            : 'Mengirim...'
                          : isEn
                            ? 'Send Message'
                            : 'Kirim Pesan'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyUrl}
                        className="rounded-full"
                      >
                        <Copy size={13} className="mr-1.5" />
                        {isEn ? 'Copy Link' : 'Salin Tautan'}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </motion.div>
        </div>

        {/* Bottom HUD Info Bar */}
        <div className="relative z-10 flex shrink-0 flex-col items-start justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-end sm:gap-4 sm:p-5 dark:border-slate-800 dark:bg-slate-950/70">
          <div className="min-w-0">
            <span className="mb-1 inline-block rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-blue-700 uppercase dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
              {sectionBadgeMap[activeSection]}
            </span>
            <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
              {roleText}
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              <span>{profile.location ?? 'Jakarta Selatan, Indonesia'}</span>
              <span>•</span>
              <span>{profile.level ?? 'SAO System Architect'}</span>
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() =>
              onSelectSection(activeSection === 'beranda' ? 'tentang' : 'beranda')
            }
            className="shrink-0 rounded-full bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <span>
              {activeSection === 'beranda'
                ? isEn
                  ? 'About Me'
                  : 'Tentang Saya'
                : isEn
                  ? 'Home'
                  : 'Beranda'}
            </span>
            <ArrowRight size={14} className="ml-1.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
