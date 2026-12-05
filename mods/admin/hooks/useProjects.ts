import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { handleApiError } from '@/common/utils/error-handler';
import {
  projectsApi,
  type CreateProjectPayload,
  type UpdateProjectPayload,
} from '../services/projects.service';

export const PROJECTS_QUERY_KEY = ['admin', 'projects'] as const;

export const useProjects = () => {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: projectsApi.getAll,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ['summary'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectsApi.create(payload),
    onSuccess: () => {
      toast.success('Project imported to portfolio');
      invalidateAll();
    },
    onError: (err) => handleApiError(err),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateProjectPayload }) =>
      projectsApi.update(id, payload),
    onSuccess: () => {
      toast.success('Project updated');
      invalidateAll();
    },
    onError: (err) => handleApiError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => projectsApi.remove(id),
    onSuccess: () => {
      toast.success('Project removed from portfolio');
      invalidateAll();
    },
    onError: (err) => handleApiError(err),
  });

  return {
    projects: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    createProject: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateProject: updateMutation.mutateAsync,
    deleteProject: deleteMutation.mutateAsync,
  };
};
