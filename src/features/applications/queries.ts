import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { ApplicationStage } from '@/shared/domain/enums';
import { applicationApi } from './api';
import type { JobApplicationSaveInput, JobApplyInput } from './types';

export const applicationKeys = {
  all: () => ['job-applications'] as const,
  byJob: (jobId: string) => ['job-applications', 'job', jobId] as const,
};

export const useApplications = () =>
  useQuery({ queryKey: applicationKeys.all(), queryFn: applicationApi.getAll });

const useApplicationsChanged = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: applicationKeys.all() });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export const useSaveApplication = () => {
  const changed = useApplicationsChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: JobApplicationSaveInput }) =>
      id ? applicationApi.update(id, input) : applicationApi.create(input),
    onSuccess: changed,
    meta: { successMessage: t('applications.saved') },
  });
};

export const useChangeStage = () => {
  const changed = useApplicationsChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, stage, note }: { id: string; stage: ApplicationStage; note?: string | null }) =>
      applicationApi.changeStage(id, stage, note ?? null),
    onSuccess: changed,
    meta: { successMessage: t('applications.stageChanged') },
  });
};

/** The user's application to a published posting, or null. */
export const useApplicationForJob = (jobId: string) =>
  useQuery({ queryKey: applicationKeys.byJob(jobId), queryFn: () => applicationApi.findByJob(jobId), enabled: !!jobId });

export const useApplyToJob = (jobId: string) => {
  const changed = useApplicationsChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: JobApplyInput) => applicationApi.apply(jobId, input),
    onSuccess: changed,
    meta: { successMessage: t('jobs.openings.apply.done') },
  });
};

export const useDeleteApplication = () => {
  const changed = useApplicationsChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => applicationApi.delete(id),
    onSuccess: changed,
    meta: { successMessage: t('applications.deleted') },
  });
};
