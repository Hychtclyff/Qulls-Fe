'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  ExternalLink,
  FileText,
  Hash,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { Input } from '@/common/components/public/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/common/components/public/ui/select';
import { Textarea } from '@/common/components/public/ui/textarea';
import {
  certificationsApi,
  type CertificationDTO,
} from '../services/certifications.service';
import { ImageDropzone } from './shared/imageDropzone';

function normalizeOptionalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export const AchievementsPage = () => {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingCert, setEditingCert] = useState<CertificationDTO | null>(null);

  const [name, setName] = useState('');
  const [issuerId, setIssuerId] = useState<string>('');
  const [newIssuerName, setNewIssuerName] = useState('');
  const [year, setYear] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [url, setUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [descId, setDescId] = useState('');
  const [descEn, setDescEn] = useState('');

  const { data: certifications = [], isLoading } = useQuery({
    queryKey: ['admin-certifications'],
    queryFn: certificationsApi.getAll,
  });

  const { data: issuers = [] } = useQuery({
    queryKey: ['admin-cert-issuers'],
    queryFn: certificationsApi.getIssuers,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      let resolvedIssuerId = issuerId ? Number(issuerId) : null;
      if (!resolvedIssuerId && newIssuerName.trim()) {
        const createdIssuer = await certificationsApi.createIssuer({
          name: newIssuerName.trim(),
        });
        resolvedIssuerId = createdIssuer.id;
        queryClient.invalidateQueries({ queryKey: ['admin-cert-issuers'] });
      }

      const payload = {
        name: name.trim(),
        issuerId: resolvedIssuerId,
        year: year.trim() || null,
        credentialId: credentialId.trim() || null,
        url: normalizeOptionalUrl(url),
        imageUrl: normalizeOptionalUrl(imageUrl),
        descId: descId.trim() || null,
        descEn: descEn.trim() || null,
      };

      if (editingCert) {
        return certificationsApi.update(editingCert.id, payload);
      }
      return certificationsApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      toast.success(
        editingCert ? 'Pencapaian diperbarui' : 'Pencapaian ditambahkan',
      );
      setViewMode('list');
      setEditingCert(null);
    },
    onError: () => toast.error('Gagal menyimpan data pencapaian'),
  });

  const deleteMutation = useMutation({
    mutationFn: certificationsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-certifications'] });
      toast.success('Pencapaian dihapus');
    },
    onError: () => toast.error('Gagal menghapus pencapaian'),
  });

  const openForm = (cert?: CertificationDTO) => {
    setEditingCert(cert ?? null);
    setName(cert?.name ?? '');
    setIssuerId(cert?.issuerId ? String(cert.issuerId) : '');
    setNewIssuerName('');
    setYear(cert?.year ?? '');
    setCredentialId(cert?.credentialId ?? '');
    setUrl(cert?.url ?? '');
    setImageUrl(cert?.imageUrl ?? '');
    setDescId(cert?.descId ?? '');
    setDescEn(cert?.descEn ?? '');
    setViewMode('form');
  };

  if (viewMode === 'form') {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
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
                {editingCert
                  ? `Edit Pencapaian: ${editingCert.name}`
                  : 'Tambah Pencapaian / Sertifikasi'}
              </h1>
              <p className="text-xs text-slate-500">
                Upload gambar sertifikat atau file PDF via drag & drop ke UploadThing.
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
              disabled={saveMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save size={14} className="mr-1.5" />
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Pencapaian'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
            <ImageDropzone
              value={imageUrl}
              onChange={setImageUrl}
              acceptPdf
              label="File Sertifikat (Gambar atau PDF • Drag & Drop)"
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Nama Sertifikasi / Pencapaian
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Junior Cyber Security (BNSP)"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Penerbit (Pilih)
                </label>
                <Select
                  value={issuerId || '__new__'}
                  onValueChange={(val) => setIssuerId(val === '__new__' ? '' : val)}
                >
                  <SelectTrigger className="w-full bg-white text-xs">
                    <SelectValue placeholder="Pilih penerbit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__new__">-- Penerbit Baru --</SelectItem>
                    {issuers.map((iss) => (
                      <SelectItem key={iss.id} value={String(iss.id)}>
                        {iss.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Atau Tambah Penerbit Baru
                </label>
                <Input
                  value={newIssuerName}
                  onChange={(e) => setNewIssuerName(e.target.value)}
                  placeholder="Misal: BNSP / Dicoding"
                  disabled={Boolean(issuerId)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Tahun
                </label>
                <Input
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2025"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Credential ID
                </label>
                <Input
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  placeholder="No. Sertifikat / ID"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Link Verifikasi (Opsional)
                </label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Deskripsi (ID)
              </label>
              <Textarea
                rows={4}
                value={descId}
                onChange={(e) => setDescId(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                Description (EN)
              </label>
              <Textarea
                rows={4}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
              />
            </div>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Manajemen Pencapaian & Sertifikasi
          </h1>
          <p className="text-sm text-slate-500">
            Kelola sertifikasi dan pelatihan resmi lengkap dengan preview gambar atau dokumen PDF.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => openForm()}
          className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
        >
          <Plus size={15} />
          Tambah Pencapaian
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : certifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Award className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            Belum ada data sertifikasi atau pencapaian
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {certifications.map((cert) => {
            const isPdf = cert.imageUrl?.toLowerCase().endsWith('.pdf');
            return (
              <div
                key={cert.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
              >
                <div>
                  <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-slate-50">
                    {cert.imageUrl ? (
                      isPdf ? (
                        <a
                          href={cert.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-1.5 text-red-600 hover:underline"
                        >
                          <FileText size={28} />
                          <span className="font-mono text-xs font-semibold">
                            Dokumen Sertifikat PDF
                          </span>
                        </a>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cert.imageUrl}
                          alt={cert.name}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <Award size={28} className="text-slate-300" />
                    )}
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <Badge className="bg-white/90 font-mono text-[10px] text-indigo-700 hover:bg-white">
                        {cert.issuer}
                      </Badge>
                      {cert.year && (
                        <Badge variant="outline" className="bg-white/90 font-mono text-[10px]">
                          {cert.year}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 p-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {cert.name}
                    </h3>
                    {cert.descId && (
                      <p className="line-clamp-2 text-xs text-slate-500">
                        {cert.descId}
                      </p>
                    )}
                    {cert.credentialId && (
                      <p className="flex items-center gap-1 pt-1 font-mono text-[10px] text-slate-400">
                        <Hash size={10} />
                        {cert.credentialId}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openForm(cert)}
                    >
                      <Pencil size={13} className="mr-1" />
                      Edit
                    </Button>
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                        title="Buka Link Verifikasi"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(cert.id)}
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
