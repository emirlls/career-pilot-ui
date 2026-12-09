import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { JobMatchStatus } from '@/shared/domain/enums';
import { pollWhile } from '@/shared/lib/polling';
import { matchApi } from './api';
import type { MatchSource } from './types';

export const isMatchRunning = (status: JobMatchStatus) =>
  status === JobMatchStatus.Pending || status === JobMatchStatus.Processing;

/** Waiting in the queue: earlier work is still running. */
export const isMatchQueued = (status: JobMatchStatus) => status === JobMatchStatus.Pending;

export const matchKeys = {
  all: () => ['job-matches'] as const,
  forJob: (jobId: string) => ['job-matches', 'job', jobId] as const,
  detail: (id: string) => ['job-matches', 'detail', id] as const,
};

export const useJobMatches = (jobId: string) =>
  useQuery({
    queryKey: matchKeys.forJob(jobId),
    queryFn: () => matchApi.getForJob(jobId),
    refetchInterval: pollWhile((page) => page.items.some((m) => isMatchRunning(m.status)), 3000),
  });

export const useJobMatch = (id: string) =>
  useQuery({
    queryKey: matchKeys.detail(id),
    queryFn: () => matchApi.get(id),
    refetchInterval: pollWhile((match) => isMatchRunning(match.status), 3000),
  });

export const useCreateMatch = (source: MatchSource) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ jobId, resumeDocumentId }: { jobId: string; resumeDocumentId?: string | null }) =>
      matchApi.create(source, jobId, resumeDocumentId),
    onSuccess: (match) => {
      void queryClient.invalidateQueries({ queryKey: matchKeys.forJob(match.jobId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('matches.queued') },
  });
};

export const useDeleteMatch = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => matchApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: matchKeys.all() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('matches.deleted') },
  });
};
