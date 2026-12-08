import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { pageRequest } from '@/shared/api/types';
import { saveBlob } from '@/shared/lib/download';
import { platformApi } from './api';
import type {
  PlatformCandidateFilter,
  PlatformCandidateResume,
  PlatformCompanyCreateInput,
  PlatformJobFilter,
  PlatformResumeDocument,
  PlatformTextFilter,
} from './types';

export const platformKeys = {
  all: ['platform'] as const,
  overview: () => [...platformKeys.all, 'overview'] as const,
  companies: () => [...platformKeys.all, 'companies'] as const,
  companyList: (page: number, filter: PlatformTextFilter) =>
    [...platformKeys.companies(), 'list', page, filter] as const,
  company: (id: string) => [...platformKeys.companies(), id] as const,
  users: () => [...platformKeys.all, 'users'] as const,
  userList: (page: number, filter: PlatformTextFilter) =>
    [...platformKeys.users(), 'list', page, filter] as const,
  user: (id: string) => [...platformKeys.users(), id] as const,
  jobs: () => [...platformKeys.all, 'jobs'] as const,
  jobList: (page: number, filter: PlatformJobFilter) => [...platformKeys.jobs(), page, filter] as const,
  candidates: () => [...platformKeys.all, 'candidates'] as const,
  candidateList: (page: number, filter: PlatformCandidateFilter) =>
    [...platformKeys.candidates(), page, filter] as const,
  candidateResumes: (id: string) => [...platformKeys.candidates(), id, 'resumes'] as const,
};

/** Any change can move the overview totals and the other lists, so every platform query is refreshed. */
const useInvalidatePlatform = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: platformKeys.all });
};

export const usePlatformOverview = () =>
  useQuery({ queryKey: platformKeys.overview(), queryFn: platformApi.getOverview });

// Companies

export const usePlatformCompanies = (page: number, filter: PlatformTextFilter) =>
  useQuery({
    queryKey: platformKeys.companyList(page, filter),
    queryFn: () => platformApi.getCompanies({ ...pageRequest(page), ...filter }),
    placeholderData: keepPreviousData,
  });

export const usePlatformCompany = (id: string) =>
  useQuery({ queryKey: platformKeys.company(id), queryFn: () => platformApi.getCompany(id), enabled: !!id });

export const useCreatePlatformCompany = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: PlatformCompanyCreateInput) => platformApi.createCompany(input),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.companies.created') },
  });
};

export const useDeletePlatformCompany = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => platformApi.deleteCompany(id),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.companies.deleted') },
  });
};

// Users

export const usePlatformUsers = (page: number, filter: PlatformTextFilter) =>
  useQuery({
    queryKey: platformKeys.userList(page, filter),
    queryFn: () => platformApi.getUsers({ ...pageRequest(page), ...filter }),
    placeholderData: keepPreviousData,
  });

export const usePlatformUser = (id: string) =>
  useQuery({ queryKey: platformKeys.user(id), queryFn: () => platformApi.getUser(id), enabled: !!id });

export const useSetPlatformUserActivation = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      platformApi.setUserActivation(id, isActive),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.users.activationSaved') },
  });
};

export const useDeletePlatformUser = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => platformApi.deleteUser(id),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.users.deleted') },
  });
};

export const useDownloadPlatformResume = () =>
  useMutation({
    mutationFn: async (resume: PlatformResumeDocument) =>
      saveBlob(await platformApi.downloadResume(resume.id), resume.fileName),
  });

// Jobs

export const usePlatformJobs = (page: number, filter: PlatformJobFilter) =>
  useQuery({
    queryKey: platformKeys.jobList(page, filter),
    queryFn: () => platformApi.getJobs({ ...pageRequest(page), ...filter }),
    placeholderData: keepPreviousData,
  });

export const useClosePlatformJob = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => platformApi.closeJob(id),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.jobs.closed') },
  });
};

export const useDeletePlatformJob = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => platformApi.deleteJob(id),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.jobs.deleted') },
  });
};

// Candidates

export const usePlatformCandidates = (page: number, filter: PlatformCandidateFilter) =>
  useQuery({
    queryKey: platformKeys.candidateList(page, filter),
    queryFn: () => platformApi.getCandidates({ ...pageRequest(page), ...filter }),
    placeholderData: keepPreviousData,
  });

export const usePlatformCandidateResumes = (id: string | null) =>
  useQuery({
    queryKey: platformKeys.candidateResumes(id ?? ''),
    queryFn: () => platformApi.getCandidateResumes(id!),
    enabled: !!id,
  });

export const useDownloadPlatformCandidateResume = (candidateId: string) =>
  useMutation({
    mutationFn: async (resume: PlatformCandidateResume) =>
      saveBlob(await platformApi.downloadCandidateResume(candidateId, resume.id), resume.fileName),
  });

export const useDeletePlatformCandidate = () => {
  const invalidate = useInvalidatePlatform();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => platformApi.deleteCandidate(id),
    onSuccess: invalidate,
    meta: { successMessage: t('platform.candidates.deleted') },
  });
};
