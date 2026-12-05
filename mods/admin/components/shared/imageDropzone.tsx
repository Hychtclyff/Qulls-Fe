'use client';

import { useRef, useState } from 'react';
import { Cloud, ExternalLink, FileText, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/common/components/public/ui/button';
import { uploadsApi } from '../../services/uploads.service';

interface ImageDropzoneProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  acceptPdf?: boolean;
}

export const ImageDropzone = ({
  value,
  onChange,
  label = 'Logo / Gambar',
  hint,
  acceptPdf = false,
}: ImageDropzoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [lastProvider, setLastProvider] = useState<'uploadthing' | 'local' | null>(
    null,
  );
  const [isUploadedPdf, setIsUploadedPdf] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const defaultHint = acceptPdf
    ? 'Seret & lepas Gambar atau PDF ke sini, atau klik untuk memilih file (maks 8MB)'
    : 'Seret & lepas gambar ke sini, atau klik untuk memilih file (PNG, JPG, WebP maks 8MB)';

  const processFile = async (file: File) => {
    const isImage = file.type.startsWith('image/');
    const isPdf = acceptPdf && file.type === 'application/pdf';
    if (!isImage && !isPdf) {
      toast.error(
        acceptPdf
          ? 'File harus berupa Gambar atau PDF'
          : 'File harus berupa gambar (PNG, JPG, WebP, GIF, SVG)',
      );
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 8 MB');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadsApi.uploadImage(file);
      onChange(res.url);
      setLastProvider(res.provider);
      setIsUploadedPdf(isPdf);
      toast.success(
        res.provider === 'uploadthing'
          ? 'File berhasil diupload ke UploadThing Cloud'
          : 'File berhasil diupload ke server lokal',
      );
    } catch {
      toast.error('Gagal mengupload file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        {lastProvider && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-600">
            <Cloud size={11} />
            {lastProvider === 'uploadthing' ? 'UploadThing Synced' : 'Server Hosted'}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={acceptPdf ? 'image/*,application/pdf' : 'image/*'}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void processFile(file);
          e.target.value = '';
        }}
        className="hidden"
      />

      {value ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex items-center gap-4 rounded-2xl border p-3 transition ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50'
              : 'border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
            {isUploadedPdf || value.toLowerCase().endsWith('.pdf') ? (
              <div className="flex flex-col items-center gap-1 text-red-600">
                <FileText size={24} />
                <span className="font-mono text-[9px] font-bold">PDF</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt="Uploaded preview"
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-slate-700">
                File siap digunakan (drag file baru untuk mengganti)
              </p>
              {(isUploadedPdf || value.toLowerCase().endsWith('.pdf')) && (
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  Buka PDF
                  <ExternalLink size={11} />
                </a>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUploading}
                onClick={() => inputRef.current?.click()}
                className="h-7 bg-white text-xs"
              >
                {isUploading ? (
                  <Loader2 size={12} className="mr-1.5 animate-spin" />
                ) : (
                  <UploadCloud size={12} className="mr-1.5" />
                )}
                Ganti File
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  onChange('');
                  setLastProvider(null);
                  setIsUploadedPdf(false);
                }}
                className="h-7 text-xs text-red-500 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={12} className="mr-1" />
                Hapus
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !isUploading && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30'
          }`}
        >
          {isUploading ? (
            <Loader2 size={26} className="mb-2 animate-spin text-indigo-600" />
          ) : (
            <UploadCloud size={26} className="mb-2 text-indigo-500" />
          )}
          <p className="text-xs font-semibold text-slate-700">
            {isUploading
              ? 'Mengupload file...'
              : acceptPdf
                ? 'Klik atau Drag & Drop Gambar / PDF di sini'
                : 'Klik atau Drag & Drop gambar di sini'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{hint ?? defaultHint}</p>
        </div>
      )}
    </div>
  );
};
