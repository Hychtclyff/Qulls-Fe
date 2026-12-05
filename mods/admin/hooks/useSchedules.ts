import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { handleApiError } from '@/common/utils/error-handler';
import {
  schedulesApi,
  type CreateSchedulePayload,
  type UpdateSchedulePayload,
} from '../services/schedules.service';

export const SCHEDULES_QUERY_KEY = ['admin', 'schedules'] as const;

export const useSchedules = () => {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: SCHEDULES_QUERY_KEY,
    queryFn: schedulesApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateSchedulePayload) => schedulesApi.create(payload),
    onSuccess: () => {
      toast.success('Schedule created');
      queryClient.invalidateQueries({ queryKey: SCHEDULES_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSchedulePayload }) =>
      schedulesApi.update(id, payload),
    onSuccess: () => {
      toast.success('Schedule updated');
      queryClient.invalidateQueries({ queryKey: SCHEDULES_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => schedulesApi.remove(id),
    onSuccess: () => {
      toast.success('Schedule deleted');
      queryClient.invalidateQueries({ queryKey: SCHEDULES_QUERY_KEY });
    },
    onError: (err) => handleApiError(err),
  });

  const syncGoogleMutation = useMutation({
    mutationFn: () => schedulesApi.syncGoogle(),
    onSuccess: (res) => {
      toast.success(
        `Google Calendar tersinkron: ${res.fetched} event (${res.created} baru, ${res.updated} diperbarui)`,
      );
      queryClient.invalidateQueries({ queryKey: SCHEDULES_QUERY_KEY });
    },
    onError: (err) => handleApiError(err, 'Gagal sync Google Calendar'),
  });

  return {
    schedules: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    createSchedule: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateSchedule: updateMutation.mutateAsync,
    deleteSchedule: deleteMutation.mutateAsync,
    syncGoogle: syncGoogleMutation.mutateAsync,
    isSyncingGoogle: syncGoogleMutation.isPending,
  };
};
