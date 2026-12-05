import { useQuery } from '@tanstack/react-query';
import { repositoryApi } from '../services/repository.service';
import { useState, useMemo } from 'react';

export const useRepo = () => {
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('ALL');

  const orgsQuery = useQuery({
    queryKey: ['github-orgs'],
    queryFn: repositoryApi.getListOrg,
    refetchOnWindowFocus: false,
  });

  const allReposQuery = useQuery({
    queryKey: ['github-repo-all'],
    queryFn: () => repositoryApi.getAllAccessible(),
    refetchOnWindowFocus: false,
  });

  const orgRepoQuery = useQuery({
    queryKey: ['github-repo-org', selectedOrg],
    queryFn: () => repositoryApi.getOrgRepo(selectedOrg!),
    enabled: !!selectedOrg,
    refetchOnWindowFocus: false,
  });

  const baseRepos = useMemo(() => {
    if (selectedOrg) {
      return orgRepoQuery.data?.repositories ?? [];
    }
    return allReposQuery.data?.repositories ?? [];
  }, [selectedOrg, orgRepoQuery.data, allReposQuery.data]);

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseRepos.filter((repo) => {
      const matchesSearch =
        !q ||
        repo.name.toLowerCase().includes(q) ||
        repo.owner.toLowerCase().includes(q) ||
        (repo.description || '').toLowerCase().includes(q);
      const matchesLang = selectedLang === 'ALL' || repo.primaryLanguage === selectedLang;
      return matchesSearch && matchesLang;
    });
  }, [baseRepos, searchQuery, selectedLang]);

  const categories = useMemo(() => {
    const langs = baseRepos.map((r) => r.primaryLanguage).filter(Boolean);
    return ['ALL', ...Array.from(new Set(langs))];
  }, [baseRepos]);

  return {
    orgs: orgsQuery.data || [],
    allRepos: baseRepos,
    filteredRepos,
    categories,
    isLoading: orgsQuery.isLoading || allReposQuery.isLoading || orgRepoQuery.isFetching,
    searchQuery,
    setSearchQuery,
    selectedLang,
    setSelectedLang,
    selectedOrg,
    setSelectedOrg,
    refetchRepos: allReposQuery.refetch,
  };
};
