import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { handleApiError } from '@/common/utils/error-handler';
import {
  tasksApi,
  type CreateTaskPayload,
  type UpdateTaskPayload,
} from '../services/tasks.service';

export const TASKS_QUERY_KEY = ['admin', 'tasks'] as const;

export const useTasks = () => {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: TASKS_QUERY_KEY,
    queryFn: tasksApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateTaskPayload) => tasksApi.create(payload),
    onSuccess: () => {
      toast.success('Task created');
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateTaskPayload }) =>
      tasksApi.update(id, payload),
    onSuccess: () => {
      toast.success('Task updated');
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => tasksApi.remove(id),
    onSuccess: () => {
      toast.success('Task deleted');
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const syncOdooMutation = useMutation({
    mutationFn: () => tasksApi.syncOdoo(),
    onSuccess: (res) => {
      toast.success(
        `Odoo Synced: ${res.fetched} task (${res.created} baru, ${res.updated} diperbarui)`,
      );
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY });
    },
    onError: (err) => handleApiError(err, 'Gagal sync task dari Odoo'),
  });

  return {
    tasks: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    createTask: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateTask: updateMutation.mutateAsync,
    deleteTask: deleteMutation.mutateAsync,
    syncOdoo: syncOdooMutation.mutateAsync,
    isSyncingOdoo: syncOdooMutation.isPending,
  };
};
