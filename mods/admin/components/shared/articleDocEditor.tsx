'use client';

import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Code2,
  Eye,
  FileText,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  Plus,
  Quote,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { ArticleRenderer } from '@/common/components/public/ArticleRenderer';
import { Button } from '@/common/components/public/ui/button';
import { Input } from '@/common/components/public/ui/input';
import { Textarea } from '@/common/components/public/ui/textarea';
import { uploadsApi } from '../../services/uploads.service';

type DocBlock =
  | { id: string; type: 'text'; content: string }
  | { id: string; type: 'image'; src: string; caption: string };

interface ArticleDocEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

let blockSeq = 0;
function nextBlockId(prefix: string): string {
  blockSeq += 1;
  return `${prefix}-${blockSeq}`;
}

function parseBlocks(raw: string): DocBlock[] {
  if (!raw.trim()) {
    return [{ id: 'block-0', type: 'text', content: '' }];
  }

  const lines = raw.split('\n');
  const blocks: DocBlock[] = [];
  let textBuffer: string[] = [];
  let counter = 0;

  const flushText = () => {
    const joined = textBuffer.join('\n').trim();
    if (joined) {
      blocks.push({ id: `block-${counter++}`, type: 'text', content: joined });
    }
    textBuffer = [];
  };

  for (const line of lines) {
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line.trim());
    if (imgMatch) {
      flushText();
      blocks.push({
        id: `block-${counter++}`,
        type: 'image',
        caption: imgMatch[1] || '',
        src: imgMatch[2],
      });
    } else {
      textBuffer.push(line);
    }
  }

  flushText();
  return blocks.length > 0
    ? blocks
    : [{ id: 'block-0', type: 'text', content: '' }];
}

function serializeBlocks(blocks: DocBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === 'image') {
        return `![${block.caption.trim() || 'Gambar Proyek'}](${block.src})`;
      }
      return block.content.trim();
    })
    .filter(Boolean)
    .join('\n\n');
}

export const ArticleDocEditor = ({
  value,
  onChange,
  placeholder = 'Tulis artikel studi kasus proyek (arsitektur, tantangan, solusi, hasil)...',
}: ArticleDocEditorProps) => {
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [blocks, setBlocks] = useState<DocBlock[]>(() => parseBlocks(value));
  const [activeTextId, setActiveTextId] = useState<string>(
    () => blocks[0]?.id ?? 'block-0',
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const commitBlocks = (next: DocBlock[]) => {
    const normalized =
      next.length > 0 ? next : [{ id: nextBlockId('block'), type: 'text' as const, content: '' }];
    setBlocks(normalized);
    onChange(serializeBlocks(normalized));
  };

  const insertSnippet = (before: string, after = '', fallbackText = '') => {
    const targetId =
      blocks.find((b) => b.id === activeTextId && b.type === 'text')?.id ??
      blocks.find((b) => b.type === 'text')?.id;

    if (!targetId) {
      const newId = nextBlockId('block');
      const next: DocBlock[] = [
        ...blocks,
        { id: newId, type: 'text', content: `${before}${fallbackText}${after}` },
      ];
      setActiveTextId(newId);
      commitBlocks(next);
      return;
    }

    const el = textareaRefs.current[targetId];
    const targetBlock = blocks.find((b) => b.id === targetId);
    const currentText = targetBlock?.type === 'text' ? targetBlock.content : '';

    if (!el) {
      commitBlocks(
        blocks.map((b) =>
          b.id === targetId && b.type === 'text'
            ? {
                ...b,
                content: `${currentText}${currentText ? '\n' : ''}${before}${fallbackText}${after}`,
              }
            : b,
        ),
      );
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = currentText.slice(start, end) || fallbackText;
    const updatedText = `${currentText.slice(0, start)}${before}${selected}${after}${currentText.slice(end)}`;

    commitBlocks(
      blocks.map((b) =>
        b.id === targetId && b.type === 'text' ? { ...b, content: updatedText } : b,
      ),
    );

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 5 MB');
      return;
    }

    setIsUploadingImage(true);
    try {
      const res = await uploadsApi.uploadImage(file);
      const newImageBlock: DocBlock = {
        id: nextBlockId('img'),
        type: 'image',
        src: res.url,
        caption: file.name.replace(/\.[^.]+$/, ''),
      };
      const nextTextBlock: DocBlock = {
        id: nextBlockId('txt'),
        type: 'text',
        content: '',
      };
      commitBlocks([...blocks, newImageBlock, nextTextBlock]);
      setActiveTextId(nextTextBlock.id);
      toast.success(
        res.provider === 'uploadthing'
          ? 'Gambar diupload ke UploadThing'
          : 'Gambar ditambahkan ke artikel',
      );
    } catch {
      toast.error('Gagal mengupload gambar ke UploadThing');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const addTextBlock = () => {
    const newId = nextBlockId('txt');
    commitBlocks([...blocks, { id: newId, type: 'text', content: '' }]);
    setActiveTextId(newId);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    commitBlocks(next);
  };

  const removeBlock = (id: string) => {
    commitBlocks(blocks.filter((b) => b.id !== id));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Doc Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Heading 2"
            onClick={() => insertSnippet('\n## ', '', 'Judul Bagian')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Heading2 size={15} />
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => insertSnippet('\n### ', '', 'Sub Judul')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Heading3 size={15} />
          </button>
          <button
            type="button"
            title="Bold"
            onClick={() => insertSnippet('**', '**', 'teks tebal')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => insertSnippet('*', '*', 'teks miring')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            title="Bullet List"
            onClick={() => insertSnippet('\n- ', '', 'Poin penting')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            title="Quote"
            onClick={() => insertSnippet('\n> ', '', 'Highlight / Catatan Arsitektur')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            title="Code Block"
            onClick={() => insertSnippet('\n```\n', '\n```\n', '// snippet kode')}
            className="rounded-md p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600"
          >
            <Code2 size={15} />
          </button>

          <span className="mx-1 h-4 w-px bg-slate-200" />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadImage}
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isUploadingImage}
            onClick={() => fileInputRef.current?.click()}
            className="h-7 gap-1.5 bg-white text-xs text-indigo-700 hover:bg-indigo-50"
          >
            <ImagePlus size={14} />
            {isUploadingImage ? 'Uploading...' : 'Upload Gambar'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addTextBlock}
            className="h-7 gap-1 bg-white text-xs"
          >
            <Plus size={13} />
            Blok Teks
          </Button>
        </div>

        <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'write'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText size={12} />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'preview'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye size={12} />
            Preview
          </button>
        </div>
      </div>

      {/* Block Editor or Live Preview */}
      {mode === 'write' ? (
        <div className="space-y-3 bg-slate-50/40 p-4">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              className="group relative rounded-xl border border-slate-200 bg-white p-3 transition focus-within:border-indigo-300"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                  {block.type === 'image' ? 'Blok Gambar' : 'Blok Teks'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                    title="Pindah ke atas"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                    title="Pindah ke bawah"
                  >
                    <ArrowDown size={12} />
                  </button>
                  {blocks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="rounded p-1 text-red-400 hover:bg-red-50 hover:text-red-600"
                      title="Hapus blok"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              {block.type === 'text' ? (
                <Textarea
                  ref={(el) => {
                    textareaRefs.current[block.id] = el;
                  }}
                  rows={5}
                  value={block.content}
                  onFocus={() => setActiveTextId(block.id)}
                  onChange={(e) =>
                    commitBlocks(
                      blocks.map((b) =>
                        b.id === block.id && b.type === 'text'
                          ? { ...b, content: e.target.value }
                          : b,
                      ),
                    )
                  }
                  placeholder={placeholder}
                  className="resize-y border-0 bg-transparent p-0 font-mono text-xs leading-relaxed focus-visible:ring-0"
                />
              ) : (
                <div className="space-y-2.5">
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={block.src}
                      alt={block.caption || 'Preview gambar artikel'}
                      className="max-h-72 w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      value={block.caption}
                      onChange={(e) =>
                        commitBlocks(
                          blocks.map((b) =>
                            b.id === block.id && b.type === 'image'
                              ? { ...b, caption: e.target.value }
                              : b,
                          ),
                        )
                      }
                      placeholder="Caption / keterangan gambar..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-8 shrink-0 text-xs"
                    >
                      <Upload size={12} className="mr-1" />
                      Tambah Lagi
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="min-h-[260px] max-h-[540px] overflow-y-auto bg-white p-5">
          {value.trim() ? (
            <ArticleRenderer content={value} />
          ) : (
            <p className="text-xs text-slate-400">
              Belum ada konten artikel untuk dipratinjau.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
