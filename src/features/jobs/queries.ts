import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MAX_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { jobApi } from './api';
import type { JobSaveInput, JobScope } from './types';

const scopeKey = (scope: JobScope) => (scope.kind === 'company' ? `company:${scope.tenantId}` : 'personal');

export const jobKeys = {
  all: (scope: JobScope) => ['jobs', scopeKey(scope)] as const,
  list: (scope: JobScope, page: number) => ['jobs', scopeKey(scope), 'list', page] as const,
  options: (scope: JobScope) => ['jobs', scopeKey(scope), 'options'] as const,
  detail: (scope: JobScope, id: string) => ['jobs', scopeKey(scope), 'detail', id] as const,
  publishedList: (page: number) => ['jobs', 'published', 'list', page] as const,
  published: (id: string) => ['jobs', 'published', 'detail', id] as const,
};

export const useJobs = (scope: JobScope, page: number) =>
  useQuery({
    queryKey: jobKeys.list(scope, page),
    queryFn: () => jobApi.getList(scope, pageRequest(page)),
    placeholderData: keepPreviousData,
  });

/** Up to the API's page cap, for pickers and for naming jobs in lists (a company keeps far fewer open postings). */
export const useJobOptions = (scope: JobScope) =>
  useQuery({
    queryKey: jobKeys.options(scope),
    queryFn: () => jobApi.getList(scope, { maxResultCount: MAX_PAGE_SIZE }),
    select: (result) => result.items,
  });

export const useJob = (scope: JobScope, id: string) =>
  useQuery({ queryKey: jobKeys.detail(scope, id), queryFn: () => jobApi.get(scope, id), enabled: !!id });

/** Open postings of every company. */
export const usePublishedJobs = (page: number) =>
  useQuery({
    queryKey: jobKeys.publishedList(page),
    queryFn: () => jobApi.getPublishedList(pageRequest(page)),
    placeholderData: keepPreviousData,
  });

export const usePublishedJob = (id: string) =>
  useQuery({ queryKey: jobKeys.published(id), queryFn: () => jobApi.getPublished(id), enabled: !!id });

const useJobsChanged = (scope: JobScope) => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: jobKeys.all(scope) });
    if (scope.kind === 'personal') void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    // Publishing or closing a posting changes the open postings everyone sees.
    else void queryClient.invalidateQueries({ queryKey: ['jobs', 'published'] });
  };
};

export const useSaveJob = (scope: JobScope) => {
  const changed = useJobsChanged(scope);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: JobSaveInput }) =>
      id ? jobApi.update(scope, id, input) : jobApi.create(scope, input),
    onSuccess: changed,
    meta: { successMessage: t('jobs.saved') },
  });
};

export const useDeleteJob = () => {
  const changed = useJobsChanged({ kind: 'personal' });
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => jobApi.delete(id),
    onSuccess: changed,
    meta: { successMessage: t('jobs.deleted') },
  });
};

export const usePublishJob = (tenantId: string) => {
  const changed = useJobsChanged({ kind: 'company', tenantId });
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => jobApi.publish(tenantId, id),
    onSuccess: changed,
    meta: { successMessage: t('jobs.published') },
  });
};

export const useCloseJob = (tenantId: string) => {
  const changed = useJobsChanged({ kind: 'company', tenantId });
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => jobApi.close(tenantId, id),
    onSuccess: changed,
    meta: { successMessage: t('jobs.closed') },
  });
};

export const useCopyJobToCompany = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ tenantId, jobId }: { tenantId: string; jobId: string }) =>
      jobApi.copyToCompany(tenantId, jobId),
    onSuccess: (_, { tenantId }) =>
      void queryClient.invalidateQueries({ queryKey: jobKeys.all({ kind: 'company', tenantId }) }),
    meta: { successMessage: t('jobs.copyToCompany.done') },
  });
};

export const useExtractRequirements = (scope: JobScope) =>
  useMutation({ mutationFn: (id: string) => jobApi.extractRequirements(scope, id) });
