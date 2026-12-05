'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Briefcase,
  ExternalLink,
  GraduationCap,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { Input } from '@/common/components/public/ui/input';
import { Textarea } from '@/common/components/public/ui/textarea';
import {
  educationApi,
  experiencesApi,
  type EducationDTO,
  type ExperienceDTO,
} from '../services/career.service';
import { ImageDropzone } from './shared/imageDropzone';

function normalizeOptionalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const CareerPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'experiences' | 'education'>('experiences');
  const [viewMode, setViewMode] = useState<'list' | 'exp-form' | 'edu-form'>(
    'list',
  );

  // Experience Form State
  const [editingExp, setEditingExp] = useState<ExperienceDTO | null>(null);
  const [company, setCompany] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roleEn, setRoleEn] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [jobType, setJobType] = useState('');
  const [expLogoUrl, setExpLogoUrl] = useState('');
  const [expDescId, setExpDescId] = useState('');
  const [expDescEn, setExpDescEn] = useState('');

  // Education Form State
  const [editingEdu, setEditingEdu] = useState<EducationDTO | null>(null);
  const [school, setSchool] = useState('');
  const [degreeId, setDegreeId] = useState('');
  const [degreeEn, setDegreeEn] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduLogoUrl, setEduLogoUrl] = useState('');
  const [researchUrl, setResearchUrl] = useState('');
  const [eduDescId, setEduDescId] = useState('');
  const [eduDescEn, setEduDescEn] = useState('');

  const { data: experiences = [], isLoading: expLoading } = useQuery({
    queryKey: ['admin-experiences'],
    queryFn: experiencesApi.getAll,
  });

  const { data: education = [], isLoading: eduLoading } = useQuery({
    queryKey: ['admin-education'],
    queryFn: educationApi.getAll,
  });

  const saveExpMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        company: company.trim(),
        roleId: roleId.trim(),
        roleEn: roleEn.trim(),
        period: expPeriod.trim(),
        jobType: jobType.trim() || null,
        logoUrl: normalizeOptionalUrl(expLogoUrl),
        descId: expDescId.trim() || null,
        descEn: expDescEn.trim() || null,
      };
      if (editingExp) {
        return experiencesApi.update(editingExp.id, payload);
      }
      return experiencesApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experiences'] });
      toast.success(
        editingExp ? 'Pengalaman karir diperbarui' : 'Pengalaman karir ditambahkan',
      );
      setViewMode('list');
      setEditingExp(null);
    },
    onError: () => toast.error('Gagal menyimpan pengalaman karir'),
  });

  const deleteExpMutation = useMutation({
    mutationFn: experiencesApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experiences'] });
      toast.success('Pengalaman karir dihapus');
    },
    onError: () => toast.error('Gagal menghapus pengalaman karir'),
  });

  const saveEduMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        school: school.trim(),
        degreeId: degreeId.trim(),
        degreeEn: degreeEn.trim(),
        period: eduPeriod.trim() || null,
        logoUrl: normalizeOptionalUrl(eduLogoUrl),
        researchUrl: normalizeOptionalUrl(researchUrl),
        descId: eduDescId.trim() || null,
        descEn: eduDescEn.trim() || null,
      };
      if (editingEdu) {
        return educationApi.update(editingEdu.id, payload);
      }
      return educationApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      toast.success(
        editingEdu ? 'Riwayat pendidikan diperbarui' : 'Riwayat pendidikan ditambahkan',
      );
      setViewMode('list');
      setEditingEdu(null);
    },
    onError: () => toast.error('Gagal menyimpan riwayat pendidikan'),
  });

  const deleteEduMutation = useMutation({
    mutationFn: educationApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      toast.success('Riwayat pendidikan dihapus');
    },
    onError: () => toast.error('Gagal menghapus riwayat pendidikan'),
  });

  const openExpForm = (exp?: ExperienceDTO) => {
    setEditingExp(exp ?? null);
    setCompany(exp?.company ?? '');
    setRoleId(exp?.roleId ?? '');
    setRoleEn(exp?.roleEn ?? '');
    setExpPeriod(exp?.period ?? '');
    setJobType(exp?.jobType ?? '');
    setExpLogoUrl(exp?.logoUrl ?? '');
    setExpDescId(exp?.descId ?? '');
    setExpDescEn(exp?.descEn ?? '');
    setTab('experiences');
    setViewMode('exp-form');
  };

  const openEduForm = (edu?: EducationDTO) => {
    setEditingEdu(edu ?? null);
    setSchool(edu?.school ?? '');
    setDegreeId(edu?.degreeId ?? '');
    setDegreeEn(edu?.degreeEn ?? '');
    setEduPeriod(edu?.period ?? '');
    setEduLogoUrl(edu?.logoUrl ?? '');
    setResearchUrl(edu?.researchUrl ?? '');
    setEduDescId(edu?.descId ?? '');
    setEduDescEn(edu?.descEn ?? '');
    setTab('education');
    setViewMode('edu-form');
  };

  // Full-Width Experience Form View (Tanpa Modal)
  if (viewMode === 'exp-form') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveExpMutation.mutate();
        }}
        className="space-y-6"
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setViewMode('list')}
              className="gap-1.5"
            >
              <ArrowLeft size={14} />
              Kembali
            </Button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {editingExp ? 'Edit Pengalaman Karir' : 'Tambah Pengalaman Karir'}
              </h1>
              <p className="text-xs text-slate-500">
                Upload logo perusahaan via drag & drop (terintegrasi Cloud Image) dan lengkapi detail karir.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewMode('list')}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saveExpMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save size={14} className="mr-1.5" />
              {saveExpMutation.isPending ? 'Menyimpan...' : 'Simpan Karir'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
            <ImageDropzone
              value={expLogoUrl}
              onChange={setExpLogoUrl}
              label="Logo Perusahaan (Drag & Drop)"
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Perusahaan / Instansi
              </label>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="PT Sinergi Informatika Semen Indonesia (PT SISI)"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Periode
                </label>
                <Input
                  value={expPeriod}
                  onChange={(e) => setExpPeriod(e.target.value)}
                  placeholder="Agu 2026 – Feb 2027"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Tipe Pekerjaan
                </label>
                <Input
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  placeholder="Internship / Full-time"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Role / Posisi (ID)
                </label>
                <Input
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Role / Position (EN)
                </label>
                <Input
                  value={roleEn}
                  onChange={(e) => setRoleEn(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Deskripsi Kontribusi (ID)
              </label>
              <Textarea
                rows={4}
                value={expDescId}
                onChange={(e) => setExpDescId(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Contribution Description (EN)
              </label>
              <Textarea
                rows={4}
                value={expDescEn}
                onChange={(e) => setExpDescEn(e.target.value)}
              />
            </div>
          </div>
        </div>
      </form>
    );
  }

  // Full-Width Education Form View (Tanpa Modal)
  if (viewMode === 'edu-form') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveEduMutation.mutate();
        }}
        className="space-y-6"
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setViewMode('list')}
              className="gap-1.5"
            >
              <ArrowLeft size={14} />
              Kembali
            </Button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {editingEdu ? 'Edit Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}
              </h1>
              <p className="text-xs text-slate-500">
                Upload logo kampus via drag & drop (terintegrasi Cloud Image) dan lengkapi detail studi.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewMode('list')}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saveEduMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save size={14} className="mr-1.5" />
              {saveEduMutation.isPending ? 'Menyimpan...' : 'Simpan Pendidikan'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
            <ImageDropzone
              value={eduLogoUrl}
              onChange={setEduLogoUrl}
              label="Logo Kampus / Institusi (Drag & Drop)"
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Nama Kampus / Institusi
              </label>
              <Input
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="Universitas Jambi"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Periode
                </label>
                <Input
                  value={eduPeriod}
                  onChange={(e) => setEduPeriod(e.target.value)}
                  placeholder="2022 – 2026"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Link Publikasi / Skripsi
                </label>
                <Input
                  value={researchUrl}
                  onChange={(e) => setResearchUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Gelar / Jurusan (ID)
                </label>
                <Input
                  value={degreeId}
                  onChange={(e) => setDegreeId(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Degree / Major (EN)
                </label>
                <Input
                  value={degreeEn}
                  onChange={(e) => setDegreeEn(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Deskripsi Studi & Prestasi (ID)
              </label>
              <Textarea
                rows={4}
                value={eduDescId}
                onChange={(e) => setEduDescId(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Study & Achievement Description (EN)
              </label>
              <Textarea
                rows={4}
                value={eduDescEn}
                onChange={(e) => setEduDescEn(e.target.value)}
              />
            </div>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Tab Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Manajemen Karir & Pendidikan
          </h1>
          <p className="text-sm text-slate-500">
            Kelola riwayat pengalaman kerja, logo perusahaan/kampus (drag & drop), serta pendidikan yang tampil di halaman Tentang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setTab('experiences')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'experiences'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <Briefcase size={13} />
              Karir ({experiences.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('education')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'education'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <GraduationCap size={13} />
              Pendidikan ({education.length})
            </button>
          </div>

          <Button
            type="button"
            onClick={() =>
              tab === 'experiences' ? openExpForm() : openEduForm()
            }
            className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus size={15} />
            {tab === 'experiences' ? 'Tambah Karir' : 'Tambah Pendidikan'}
          </Button>
        </div>
      </div>

      {/* Experiences List */}
      {tab === 'experiences' && (
        <div className="space-y-3">
          {expLoading ? (
            <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ) : experiences.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Briefcase className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                Belum ada data pengalaman karir
              </p>
            </div>
          ) : (
            experiences.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-start"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {exp.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={exp.logoUrl}
                        alt={exp.company}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Briefcase size={20} className="text-indigo-500" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {exp.roleId}
                      </h3>
                      {exp.jobType && (
                        <Badge variant="outline" className="text-[10px]">
                          {exp.jobType}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-indigo-600">
                      {exp.company}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">
                      {exp.period}
                    </p>
                    {exp.descId && (
                      <p className="pt-1 text-xs leading-relaxed text-slate-600">
                        {exp.descId}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openExpForm(exp)}
                  >
                    <Pencil size={13} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteExpMutation.mutate(exp.id)}
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Education List */}
      {tab === 'education' && (
        <div className="space-y-3">
          {eduLoading ? (
            <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ) : education.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <GraduationCap className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                Belum ada data riwayat pendidikan
              </p>
            </div>
          ) : (
            education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-start"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {edu.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={edu.logoUrl}
                        alt={edu.school}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <GraduationCap size={22} className="text-indigo-500" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">
                      {edu.degreeId} —{' '}
                      <span className="text-indigo-600">{edu.school}</span>
                    </h3>
                    {edu.period && (
                      <p className="font-mono text-[11px] text-slate-400">
                        {edu.period}
                      </p>
                    )}
                    {edu.descId && (
                      <p className="pt-1 text-xs leading-relaxed text-slate-600">
                        {edu.descId}
                      </p>
                    )}
                    {edu.researchUrl && (
                      <a
                        href={edu.researchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Lihat Publikasi
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEduForm(edu)}
                  >
                    <Pencil size={13} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteEduMutation.mutate(edu.id)}
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
