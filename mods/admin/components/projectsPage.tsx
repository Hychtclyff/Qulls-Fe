'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  Github,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Tag,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { Input } from '@/common/components/public/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/common/components/public/ui/popover';
import { useRepo } from '../hooks/useRepository';
import { useProjects } from '../hooks/useProjects';
import type {
  ProjectDTO,
  ProjectRepositoryItemDTO,
} from '../services/projects.service';
import type { RepoData } from '../services/repository.service';
import { ArticleDocEditor } from './shared/articleDocEditor';
import { ImageDropzone } from './shared/imageDropzone';

function normalizeOptionalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function extractRepoKeywords(repo: {
  topics?: string[];
  primaryLanguage?: string | null;
  language?: string | null;
}): string[] {
  const lang = repo.primaryLanguage ?? repo.language;
  return [
    ...(repo.topics ?? []),
    ...(lang && lang !== 'Unknown' ? [lang] : []),
  ];
}

let editorSeq = 0;
function nextEditorKey(prefix: string): string {
  editorSeq += 1;
  return `${prefix}-${editorSeq}`;
}

export const ProjectPage = () => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'editor'>('list');
  const [editorKey, setEditorKey] = useState('new');
  const [editingProject, setEditingProject] = useState<ProjectDTO | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<RepoData | null>(null);

  const [titleId, setTitleId] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descId, setDescId] = useState('');
  const [descEn, setDescEn] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<[string, string, string]>([
    '',
    '',
    '',
  ]);
  const [demoUrl, setDemoUrl] = useState('');
  const [demoVideoUrl, setDemoVideoUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [repositories, setRepositories] = useState<ProjectRepositoryItemDTO[]>([]);
  const [customRepoLabel, setCustomRepoLabel] = useState('');
  const [customRepoUrl, setCustomRepoUrl] = useState('');
  const [extraRepoPopoverOpen, setExtraRepoPopoverOpen] = useState(false);
  const [extraRepoSearch, setExtraRepoSearch] = useState('');

  const popoverRef = useRef<HTMLDivElement | null>(null);

  const {
    projects,
    isLoading: isProjectsLoading,
    createProject,
    isCreating,
    updateProject,
    deleteProject,
  } = useProjects();

  const {
    orgs,
    filteredRepos,
    isLoading: isReposLoading,
    selectedOrg,
    setSelectedOrg,
    searchQuery,
    setSearchQuery,
  } = useRepo();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverOpen &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [popoverOpen]);

  const importedRepoIds = new Set(
    projects.map((p) => p.githubRepoId).filter((id): id is string => Boolean(id)),
  );
  const importedRepoUrls = new Set(
    projects.flatMap((p) => {
      const urls: string[] = [];
      if (p.repoUrl) urls.push(p.repoUrl);
      if (p.repositories) {
        for (const r of p.repositories) {
          if (r.repoUrl) urls.push(r.repoUrl);
        }
      }
      return urls;
    }),
  );

  const openFromRepo = (repo: RepoData) => {
    setPopoverOpen(false);
    setEditingProject(null);
    setSelectedRepo(repo);
    setEditorKey(nextEditorKey(`repo-${repo.githubRepoId}`));
    setTitleId(repo.name);
    setTitleEn(repo.name);
    setDescId(repo.description || '');
    setDescEn(repo.description || '');
    setArticleContent(
      `## Ringkasan Proyek\n${repo.description || `Studi kasus pengembangan ${repo.name}.`}\n\n## Arsitektur & Solusi\n- Teknologi utama: ${repo.primaryLanguage || 'TypeScript'}`,
    );
    setKeywords(Array.from(new Set(extractRepoKeywords(repo))).slice(0, 12));
    setKeywordInput('');
    setImageUrl('');
    setGalleryImages(['', '', '']);
    setDemoUrl(normalizeOptionalUrl(repo.homepage) ?? '');
    setDemoVideoUrl('');
    setIsPublic(true);
    setIsFeatured(false);
    setRepositories([
      {
        label: repo.name,
        repoUrl: repo.url,
        githubRepoId: repo.githubRepoId,
        stars: repo.stars,
        forks: repo.forks,
        language: repo.primaryLanguage || null,
        topics: repo.topics ?? [],
        lastPushedAt: repo.lastPushed ?? null,
      },
    ]);
    setCustomRepoLabel('');
    setCustomRepoUrl('');
    setExtraRepoPopoverOpen(false);
    setExtraRepoSearch('');
    setViewMode('editor');
  };

  const openEditView = (project: ProjectDTO) => {
    setEditingProject(project);
    setSelectedRepo(null);
    setEditorKey(`edit-${project.id}-${project.updatedAt}`);
    setTitleId(project.titleId);
    setTitleEn(project.titleEn);
    setDescId(project.descId ?? '');
    setDescEn(project.descEn ?? '');
    setArticleContent(project.articleContent ?? '');
    const nextRepos =
      project.repositories && project.repositories.length > 0
        ? project.repositories
        : project.repoUrl
          ? [
              {
                label: project.titleEn || 'Repository',
                repoUrl: project.repoUrl,
                githubRepoId: project.githubRepoId,
                stars: project.githubStars,
                forks: project.githubForks,
                language: project.githubLanguage,
                topics: project.githubTopics ?? [],
                lastPushedAt: project.lastPushedAt,
              },
            ]
          : [];
    const fallbackKeywords = Array.from(
      new Set([
        ...(project.githubTopics ?? []),
        ...(project.githubLanguage && project.githubLanguage !== 'Unknown'
          ? [project.githubLanguage]
          : []),
        ...nextRepos.flatMap((r) => extractRepoKeywords(r)),
      ]),
    );
    setKeywords(
      project.keywords.length > 0 ? project.keywords : fallbackKeywords,
    );
    setKeywordInput('');
    setImageUrl(project.imageUrl ?? '');
    const existingGallery = project.galleryImages ?? [];
    setGalleryImages([
      existingGallery[0] ?? '',
      existingGallery[1] ?? '',
      existingGallery[2] ?? '',
    ]);
    setDemoUrl(project.demoUrl ?? '');
    setDemoVideoUrl(project.demoVideoUrl ?? '');
    setIsPublic(project.public);
    setIsFeatured(project.isFeatured);
    setRepositories(nextRepos);
    setCustomRepoLabel('');
    setCustomRepoUrl('');
    setExtraRepoPopoverOpen(false);
    setExtraRepoSearch('');
    setViewMode('editor');
  };

  const closeEditor = () => {
    setViewMode('list');
    setEditingProject(null);
    setSelectedRepo(null);
  };

  const handleAddKeyword = () => {
    const cleaned = keywordInput.trim();
    if (!cleaned) return;
    if (!keywords.includes(cleaned)) {
      setKeywords((prev) => [...prev, cleaned]);
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (tag: string) => {
    setKeywords((prev) => prev.filter((item) => item !== tag));
  };

  const handleAddSyncedRepo = (repo: RepoData) => {
    if (repositories.some((r) => r.repoUrl === repo.url)) {
      toast.error('Repository tersebut sudah ada di project ini');
      return;
    }
    setRepositories((prev) => [
      ...prev,
      {
        label: repo.name,
        repoUrl: repo.url,
        githubRepoId: repo.githubRepoId,
        stars: repo.stars,
        forks: repo.forks,
        language: repo.primaryLanguage || null,
        topics: repo.topics ?? [],
        lastPushedAt: repo.lastPushed ?? null,
      },
    ]);
    const repoKeywords = extractRepoKeywords(repo);
    if (repoKeywords.length > 0) {
      setKeywords((prev) => Array.from(new Set([...prev, ...repoKeywords])));
    }
    setExtraRepoPopoverOpen(false);
    setExtraRepoSearch('');
  };

  const handleSyncKeywordsFromRepos = () => {
    const collected = repositories.flatMap((repo) => extractRepoKeywords(repo));
    if (collected.length === 0) {
      toast.info('Belum ada topic atau bahasa dari repo yang terhubung');
      return;
    }
    setKeywords((prev) => Array.from(new Set([...prev, ...collected])));
    toast.success('Label Pill Keyword disinkronkan dari repo terhubung');
  };

  const handleAddCustomRepo = () => {
    const normalized = normalizeOptionalUrl(customRepoUrl);
    const label = customRepoLabel.trim();
    if (!label || !normalized) {
      toast.error('Label service dan URL repository wajib diisi');
      return;
    }
    if (repositories.some((r) => r.repoUrl === normalized)) {
      toast.error('Repository URL tersebut sudah ditambahkan');
      return;
    }
    setRepositories((prev) => [
      ...prev,
      {
        label,
        repoUrl: normalized,
        githubRepoId: null,
        stars: 0,
        forks: 0,
        language: null,
        topics: [],
        lastPushedAt: null,
      },
    ]);
    setCustomRepoLabel('');
    setCustomRepoUrl('');
  };

  const handleUpdateRepoLabel = (index: number, label: string) => {
    setRepositories((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, label } : item)),
    );
  };

  const handleRemoveRepo = (index: number) => {
    setRepositories((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleId.trim() || !titleEn.trim()) {
      toast.error('Judul ID dan EN wajib diisi');
      return;
    }

    if (isPublic) {
      if (!articleContent.trim()) {
        toast.error(
          'Project yang ditampilkan di web wajib mengisi Artikel terkait project',
        );
        return;
      }
      if (keywords.length === 0) {
        toast.error(
          'Project yang ditampilkan di web wajib memiliki minimal 1 Label Pill keyword',
        );
        return;
      }
    }

    const sanitizedRepos = repositories
      .map((r) => ({
        ...r,
        label: r.label.trim() || 'Repository',
      }))
      .filter((r) => Boolean(r.repoUrl));

    const sanitizedGallery = galleryImages
      .map((url) => normalizeOptionalUrl(url))
      .filter((url): url is string => Boolean(url));

    const payload = {
      titleId: titleId.trim(),
      titleEn: titleEn.trim(),
      descId: descId.trim() || null,
      descEn: descEn.trim() || null,
      articleContent: articleContent.trim() || null,
      keywords,
      imageUrl: normalizeOptionalUrl(imageUrl),
      galleryImages: sanitizedGallery,
      demoUrl: normalizeOptionalUrl(demoUrl),
      demoVideoUrl: normalizeOptionalUrl(demoVideoUrl),
      repositories: sanitizedRepos,
      isFeatured,
      public: isPublic,
    };

    try {
      if (editingProject) {
        await updateProject({ id: editingProject.id, payload });
      } else if (selectedRepo) {
        await createProject({
          ...payload,
          repoUrl: sanitizedRepos[0]?.repoUrl ?? selectedRepo.url,
          githubRepoId:
            sanitizedRepos[0]?.githubRepoId ?? selectedRepo.githubRepoId,
          githubStars: sanitizedRepos[0]?.stars ?? selectedRepo.stars,
          githubForks: sanitizedRepos[0]?.forks ?? selectedRepo.forks,
          githubLanguage:
            sanitizedRepos[0]?.language ?? (selectedRepo.primaryLanguage || null),
          githubTopics: sanitizedRepos[0]?.topics ?? selectedRepo.topics ?? [],
          lastPushedAt:
            sanitizedRepos[0]?.lastPushedAt ?? selectedRepo.lastPushed ?? null,
        });
      }
      closeEditor();
    } catch {
      // Handled by useProjects mutation error toast
    }
  };

  if (viewMode === 'editor') {
    return (
      <form onSubmit={handleSaveProject} className="space-y-6">
        {/* Full-Width Editor Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={closeEditor}
              className="gap-1.5"
            >
              <ArrowLeft size={14} />
              Kembali
            </Button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {editingProject
                  ? `Edit Project: ${editingProject.titleEn}`
                  : `Konfirmasi Project: ${selectedRepo?.name ?? ''}`}
              </h1>
              <p className="text-xs text-slate-500">
                Lengkapi artikel studi kasus (bisa sisipkan gambar langsung sebagai blok visual), label keyword, dan video demo opsional.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={closeEditor}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {isCreating
                ? 'Menyimpan...'
                : editingProject
                  ? 'Simpan Perubahan'
                  : 'Konfirmasi & Simpan'}
            </Button>
          </div>
        </div>

        {/* Full-Width 12-Col Editor Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 4 Cols: Metadata, Keywords, Media & Visibility */}
          <div className="space-y-4 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-bold text-slate-900">
                Informasi & Metadata
              </h2>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Judul (ID)
                </label>
                <Input
                  value={titleId}
                  onChange={(e) => setTitleId(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Title (EN)
                </label>
                <Input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Ringkasan Singkat (ID)
                </label>
                <Input
                  value={descId}
                  onChange={(e) => setDescId(e.target.value)}
                  placeholder="Deskripsi singkat 1-2 kalimat"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Short Summary (EN)
                </label>
                <Input
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  placeholder="Short 1-2 sentence summary"
                />
              </div>

              <ImageDropzone
                value={imageUrl}
                onChange={setImageUrl}
                label="Thumbnail Project (Drag & Drop ke UploadThing)"
              />

              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Gallery Screenshots (Maks. 3 Foto)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Tampil sebagai Bento Grid
                  </span>
                </div>
                <div className="space-y-2.5">
                  {([0, 1, 2] as const).map((slotIdx) => (
                    <ImageDropzone
                      key={`gallery-slot-${slotIdx}`}
                      value={galleryImages[slotIdx]}
                      onChange={(url) =>
                        setGalleryImages((prev) => {
                          const next: [string, string, string] = [...prev];
                          next[slotIdx] = url;
                          return next;
                        })
                      }
                      label={`Screenshot ${slotIdx + 1} (Opsional)`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Live Demo URL
                </label>
                <Input
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Video Demo URL (Opsional)
                </label>
                <Input
                  value={demoVideoUrl}
                  onChange={(e) => setDemoVideoUrl(e.target.value)}
                  placeholder="https://... (MP4 / YouTube)"
                />
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  Tampilkan di Web Portfolio (Wajib Artikel & Keyword)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Tandai sebagai Featured
                </label>
              </div>
            </div>

            {/* Repositories / Microservices */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Github size={13} className="text-indigo-600" />
                  Repositories / Microservices ({repositories.length})
                </label>
                <span className="text-[11px] text-slate-400">
                  Bisa &gt; 1 repo (Tabs)
                </span>
              </div>

              {repositories.length > 0 && (
                <div className="space-y-2">
                  {repositories.map((repoItem, idx) => (
                    <div
                      key={`${repoItem.repoUrl}-${idx}`}
                      className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={repoItem.label}
                          onChange={(e) =>
                            handleUpdateRepoLabel(idx, e.target.value)
                          }
                          placeholder="Label tab (misal: Backend API)"
                          className="h-7 bg-white text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveRepo(idx)}
                          aria-label={`Remove repo ${repoItem.label}`}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <p className="truncate font-mono text-[10px] text-slate-500">
                        {repoItem.repoUrl}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add from synced GitHub/GitLab repos (Searchable shadcn Combobox) */}
              {filteredRepos.length > 0 && (
                <div className="pt-1">
                  <Popover
                    open={extraRepoPopoverOpen}
                    onOpenChange={setExtraRepoPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        role="combobox"
                        aria-expanded={extraRepoPopoverOpen}
                        className="h-8 w-full justify-between text-xs font-normal text-slate-600"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Search size={12} className="shrink-0 text-slate-400" />
                          Cari &amp; hubungkan repo Git...
                        </span>
                        <ChevronDown size={13} className="shrink-0 text-slate-400" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-80 p-2.5">
                      <div className="space-y-2">
                        <div className="relative">
                          <Search
                            size={13}
                            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400"
                          />
                          <Input
                            value={extraRepoSearch}
                            onChange={(e) => setExtraRepoSearch(e.target.value)}
                            placeholder="Cari nama repo atau bahasa..."
                            className="h-8 pl-8 text-xs"
                            autoFocus
                          />
                        </div>
                        <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                          {filteredRepos
                            .filter((repo) => {
                              const q = extraRepoSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                repo.name.toLowerCase().includes(q) ||
                                (repo.primaryLanguage ?? '')
                                  .toLowerCase()
                                  .includes(q) ||
                                repo.url.toLowerCase().includes(q)
                              );
                            })
                            .map((repo) => {
                              const alreadyAdded = repositories.some(
                                (r) => r.repoUrl === repo.url,
                              );
                              return (
                                <button
                                  key={repo.githubRepoId || repo.url}
                                  type="button"
                                  disabled={alreadyAdded}
                                  onClick={() => handleAddSyncedRepo(repo)}
                                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                                    alreadyAdded
                                      ? 'cursor-not-allowed bg-slate-50 text-slate-400'
                                      : 'hover:bg-indigo-50 hover:text-indigo-700'
                                  }`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">
                                      {repo.name}
                                    </p>
                                    <p className="truncate font-mono text-[10px] text-slate-400">
                                      {repo.primaryLanguage || 'Repo'}
                                    </p>
                                  </div>
                                  {alreadyAdded ? (
                                    <Check
                                      size={13}
                                      className="shrink-0 text-emerald-600"
                                    />
                                  ) : (
                                    <Plus
                                      size={13}
                                      className="shrink-0 text-indigo-600"
                                    />
                                  )}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Or add custom repo URL */}
              <div className="space-y-1.5 border-t border-slate-100 pt-2">
                <p className="text-[11px] font-medium text-slate-500">
                  Atau tambah URL repo manual:
                </p>
                <div className="flex gap-1.5">
                  <Input
                    value={customRepoLabel}
                    onChange={(e) => setCustomRepoLabel(e.target.value)}
                    placeholder="Label (Frontend)"
                    className="h-8 w-1/3 text-xs"
                  />
                  <Input
                    value={customRepoUrl}
                    onChange={(e) => setCustomRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="h-8 flex-1 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddCustomRepo}
                    className="h-8 text-xs"
                  >
                    <Plus size={13} />
                  </Button>
                </div>
              </div>
            </div>

            {/* Label Pills (Keywords) */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Tag size={13} className="text-indigo-600" />
                  Label Pill Keyword <span className="text-red-500">*</span>
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleSyncKeywordsFromRepos}
                  className="h-6 px-2 text-[11px] text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <RefreshCw size={11} className="mr-1" />
                  Auto dari Repo
                </Button>
              </div>
              <div className="flex gap-2">
                <Input
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddKeyword();
                    }
                  }}
                  placeholder="Misal: Enterprise, SAP ERP..."
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddKeyword}
                  className="h-8 text-xs"
                >
                  <Plus size={13} className="mr-1" />
                  Tambah
                </Button>
              </div>
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {keywords.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50/50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-700"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(tag)}
                        aria-label={`Remove ${tag}`}
                        className="text-slate-400 hover:text-red-500"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right 8 Cols: Spacious Interactive Doc Editor */}
          <div className="space-y-2 lg:col-span-8">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <BookOpen size={15} className="text-indigo-600" />
                Artikel & Dokumentasi Project <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-slate-400">
                Gambar diupload sebagai blok visual (tanpa link URL di teks)
              </span>
            </div>
            <ArticleDocEditor
              key={editorKey}
              value={articleContent}
              onChange={setArticleContent}
            />
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Searchable Popover Trigger */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Confirmed Projects
          </h1>
          <p className="text-sm text-slate-500">
            Kelola proyek yang tampil di portofolio beserta artikel studi kasus, label keyword, dan video demo.
          </p>
        </div>

        <div ref={popoverRef} className="relative">
          <Button
            type="button"
            onClick={() => setPopoverOpen((prev) => !prev)}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Github size={16} />
            Tambah Project dari Git
            <ChevronDown size={15} />
          </Button>

          {popoverOpen && (
            <div className="absolute right-0 z-50 mt-2 w-[340px] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:w-[420px]">
              <div className="space-y-2.5">
                <div className="relative">
                  <Search
                    size={14}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari repo personal atau organisasi..."
                    className="h-9 pl-9 text-xs"
                    autoFocus
                  />
                </div>

                {/* Org Filter Chips */}
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedOrg(null)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                      selectedOrg === null
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Semua (Personal + Org)
                  </button>
                  {orgs.map((org) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => setSelectedOrg(org.login)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        selectedOrg === org.login
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {org.login}
                    </button>
                  ))}
                </div>

                {/* Repo List */}
                <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                  {isReposLoading ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      Memuat repository GitHub...
                    </p>
                  ) : filteredRepos.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      Tidak ada repository yang cocok.
                    </p>
                  ) : (
                    filteredRepos.map((repo) => {
                      const alreadyImported =
                        importedRepoIds.has(repo.githubRepoId) ||
                        importedRepoUrls.has(repo.url);

                      return (
                        <button
                          key={repo.githubRepoId}
                          type="button"
                          onClick={() => openFromRepo(repo)}
                          className="flex w-full items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold text-slate-900">
                                {repo.owner ? `${repo.owner}/${repo.name}` : repo.name}
                              </span>
                              {alreadyImported && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                                  <Check size={9} />
                                  Imported
                                </span>
                              )}
                            </div>
                            {repo.description && (
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                                {repo.description}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-slate-500">
                            <span>{repo.primaryLanguage}</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-600">
                              <Star size={10} />
                              {repo.stars}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirmed Projects Grid (Hanya Project yang Sudah Dikonfirmasi) */}
      {isProjectsLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FolderGit2 className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            Belum ada proyek yang dikonfirmasi
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Klik &ldquo;Tambah Project dari Git&rdquo; di kanan atas untuk memilih repository personal atau organisasi.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{project.titleEn}</h3>
                    <p className="text-xs text-slate-400">{project.titleId}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {project.isFeatured && (
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                        Featured
                      </Badge>
                    )}
                    <Badge
                      variant={project.public ? 'default' : 'secondary'}
                      className={
                        project.public
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100'
                          : ''
                      }
                    >
                      {project.public ? 'Public' : 'Hidden'}
                    </Badge>
                  </div>
                </div>

                {project.descEn && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {project.descEn}
                  </p>
                )}

                {/* Label Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(project.keywords.length > 0
                    ? project.keywords
                    : project.githubTopics
                  ).map((kw) => (
                    <Badge
                      key={kw}
                      variant="outline"
                      className="border-indigo-200 bg-indigo-50/50 font-mono text-[10px] text-indigo-700"
                    >
                      #{kw}
                    </Badge>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen size={12} className="text-indigo-500" />
                    {project.articleContent ? 'Artikel siap' : 'Belum ada artikel'}
                  </span>
                  {project.demoVideoUrl && (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <Video size={12} />
                      Video Demo
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Star size={12} className="text-amber-500" />
                    {project.githubStars}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditView(project)}
                  >
                    <Pencil size={13} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateProject({
                        id: project.id,
                        payload: { public: !project.public },
                      })
                    }
                  >
                    {project.public ? (
                      <>
                        <EyeOff size={13} className="mr-1" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye size={13} className="mr-1" />
                        Show
                      </>
                    )}
                  </Button>
                </div>

                <div className="flex items-center gap-1.5">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                      title="Open GitHub Repo"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteProject(project.id)}
                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
