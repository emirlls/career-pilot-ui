import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MAX_PAGE_SIZE } from '@/shared/api/types';
import { saveBlob } from '@/shared/lib/download';
import { pollWhile } from '@/shared/lib/polling';
import { profileKeys } from '@/features/profile/queries';
import { resumeApi } from './api';
import { isParseRunning } from './model/parseStatus';
import type { ResumeDocument, ResumeParseApproveInput } from './types';

export const resumeKeys = {
  all: () => ['resumes'] as const,
  list: () => ['resumes', 'list'] as const,
  detail: (id: string) => ['resumes', 'detail', id] as const,
  parses: (documentId: string) => ['resumes', 'parses', documentId] as const,
  parse: (id: string) => ['resumes', 'parse', id] as const,
};

/** A user keeps a handful of resumes; one page holds them all. */
export const useResumes = () =>
  useQuery({
    queryKey: resumeKeys.list(),
    queryFn: () => resumeApi.getList({ maxResultCount: MAX_PAGE_SIZE }),
  });

export const useResume = (id: string) =>
  useQuery({ queryKey: resumeKeys.detail(id), queryFn: () => resumeApi.get(id) });

export const useResumeParses = (documentId: string) =>
  useQuery({
    queryKey: resumeKeys.parses(documentId),
    queryFn: () => resumeApi.getParses(documentId),
    refetchInterval: pollWhile((parses) => parses.some((p) => isParseRunning(p.status)), 3000),
  });

export const useResumeParse = (id: string | null) =>
  useQuery({
    queryKey: resumeKeys.parse(id ?? ''),
    queryFn: () => resumeApi.getParse(id!),
    enabled: !!id,
    refetchInterval: pollWhile((parse) => isParseRunning(parse.status), 3000),
  });

const useResumesChanged = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: resumeKeys.all() });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['my-account'] });
  };
};

export const useUploadResume = () => {
  const changed = useResumesChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (file: File) => resumeApi.upload(file),
    onSuccess: changed,
    meta: { successMessage: t('resumes.uploaded') },
  });
};

export const useSetDefaultResume = () => {
  const changed = useResumesChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => resumeApi.setDefault(id),
    onSuccess: changed,
    meta: { successMessage: t('resumes.defaultSet') },
  });
};

export const useDeleteResume = () => {
  const changed = useResumesChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => resumeApi.delete(id),
    onSuccess: changed,
    meta: { successMessage: t('resumes.deleted') },
  });
};

export const useDownloadResume = () =>
  useMutation({
    mutationFn: async (resume: ResumeDocument) =>
      saveBlob(await resumeApi.download(resume.id), resume.fileName),
  });

export const useAnalyseResume = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (documentId: string) => resumeApi.createParse(documentId),
    onSuccess: (parse) => {
      void queryClient.invalidateQueries({ queryKey: resumeKeys.parses(parse.resumeDocumentId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('resumes.analysisQueued') },
  });
};

export const useApproveParse = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ResumeParseApproveInput }) =>
      resumeApi.approve(id, input),
    onSuccess: (parse) => {
      queryClient.setQueryData(resumeKeys.parse(parse.id), parse);
      void queryClient.invalidateQueries({ queryKey: resumeKeys.parses(parse.resumeDocumentId) });
      void queryClient.invalidateQueries({ queryKey: profileKeys.mine() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('resumes.approved') },
  });
};
