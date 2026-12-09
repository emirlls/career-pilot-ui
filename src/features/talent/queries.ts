import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/company/queries';
import { isParseRunning } from '@/features/resumes/model/parseStatus';
import { pageRequest, type PagedRequest } from '@/shared/api/types';
import type { PipelineStage } from '@/shared/domain/enums';
import { saveBlob } from '@/shared/lib/download';
import { pollWhile } from '@/shared/lib/polling';
import {
  candidateApi,
  candidateNoteApi,
  candidateResumeApi,
  fitScoreApi,
  pipelineApi,
  talentSearchApi,
} from './api';
import { isIndexRunning } from './model/pipeline';
import type {
  CandidateEvaluationSaveInput,
  CandidateListFilter,
  CandidateResume,
  CandidateSaveInput,
  PipelineEntryCreateInput,
  TalentJobSearchOptions,
  TalentSearchCriteria,
} from './types';

/** Keys start with the tenant so switching companies never shows another company's cache. */
export const talentKeys = {
  all: (tenantId: string) => ['talent', tenantId] as const,
  candidates: (tenantId: string) => ['talent', tenantId, 'candidates'] as const,
  candidateList: (tenantId: string, page: number, filter: CandidateListFilter) =>
    ['talent', tenantId, 'candidates', 'list', page, filter] as const,
  candidate: (tenantId: string, id: string) => ['talent', tenantId, 'candidates', 'detail', id] as const,
  resumes: (tenantId: string, id: string) => ['talent', tenantId, 'resumes', id] as const,
  notes: (tenantId: string, id: string) => ['talent', tenantId, 'notes', id] as const,
  audit: (tenantId: string, id: string, page: number) => ['talent', tenantId, 'audit', id, page] as const,
  pipeline: (tenantId: string) => ['talent', tenantId, 'pipeline'] as const,
  jobPipeline: (tenantId: string, jobId: string) => ['talent', tenantId, 'pipeline', 'job', jobId] as const,
  fitScores: (tenantId: string, jobId: string) => ['talent', tenantId, 'fit-scores', jobId] as const,
  candidatePipeline: (tenantId: string, candidateId: string) =>
    ['talent', tenantId, 'pipeline', 'candidate', candidateId] as const,
  evaluations: (tenantId: string, entryId: string) =>
    ['talent', tenantId, 'pipeline', 'evaluations', entryId] as const,
  jobSuggestions: (tenantId: string, jobId: string, options: TalentJobSearchOptions, page: number) =>
    ['talent', tenantId, 'job-candidates', jobId, options, page] as const,
};

// Candidates

export const useCandidates = (page: number, filter: CandidateListFilter) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.candidateList(tenantId, page, filter),
    queryFn: () => candidateApi.getList(tenantId, { ...pageRequest(page), ...filter }),
    placeholderData: keepPreviousData,
  });
};

export const useCandidate = (id: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.candidate(tenantId, id),
    queryFn: () => candidateApi.get(tenantId, id),
    enabled: !!id,
  });
};

export const useSaveCandidate = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CandidateSaveInput }) =>
      id ? candidateApi.update(tenantId, id, input) : candidateApi.create(tenantId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.candidates(tenantId) }),
    meta: { successMessage: t('talent.candidates.saved') },
  });
};

export const useSetCandidateArchived = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      archived ? candidateApi.archive(tenantId, id) : candidateApi.restore(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.candidates(tenantId) }),
  });
};

export const useDeleteCandidate = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => candidateApi.delete(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.all(tenantId) }),
    meta: { successMessage: t('talent.candidates.deleted') },
  });
};

export const useCandidateAudit = (id: string, page: number, enabled: boolean) => {
  const tenantId = useTenantId();
  const request: PagedRequest = pageRequest(page);
  return useQuery({
    queryKey: talentKeys.audit(tenantId, id, page),
    queryFn: () => candidateApi.getAudit(tenantId, id, request),
    placeholderData: keepPreviousData,
    enabled,
  });
};

// Resumes

const isResumeBusy = (resume: CandidateResume) =>
  isParseRunning(resume.parseStatus) || isIndexRunning(resume.indexStatus);

export const useCandidateResumes = (candidateId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.resumes(tenantId, candidateId),
    queryFn: () => candidateResumeApi.getList(tenantId, candidateId),
    refetchInterval: pollWhile((resumes: CandidateResume[]) => resumes.some(isResumeBusy), 3000),
  });
};

type ResumeAction = 'approve' | 'retryAnalysis' | 'reindex';

export const useCandidateResumeAction = (candidateId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: ResumeAction }) =>
      candidateResumeApi[action](tenantId, candidateId, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: talentKeys.resumes(tenantId, candidateId) });
      void queryClient.invalidateQueries({ queryKey: talentKeys.candidate(tenantId, candidateId) });
    },
  });
};

export const useUploadCandidateResume = (candidateId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (file: File) => candidateResumeApi.upload(tenantId, candidateId, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.resumes(tenantId, candidateId) }),
    meta: { successMessage: t('talent.resumes.uploaded') },
  });
};

export const useDownloadCandidateResume = (candidateId: string) => {
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: async (resume: CandidateResume) =>
      saveBlob(await candidateResumeApi.download(tenantId, candidateId, resume.id), resume.fileName),
  });
};

// Notes

export const useCandidateNotes = (candidateId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.notes(tenantId, candidateId),
    queryFn: () => candidateNoteApi.getList(tenantId, candidateId),
  });
};

export const useSaveCandidateNote = (candidateId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id?: string; content: string }) =>
      id
        ? candidateNoteApi.update(tenantId, candidateId, id, content)
        : candidateNoteApi.create(tenantId, candidateId, content),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.notes(tenantId, candidateId) }),
  });
};

export const useDeleteCandidateNote = (candidateId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => candidateNoteApi.delete(tenantId, candidateId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.notes(tenantId, candidateId) }),
  });
};

// Pipeline

export const useJobPipeline = (jobId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.jobPipeline(tenantId, jobId),
    queryFn: () => pipelineApi.getByJob(tenantId, jobId),
    enabled: !!jobId,
  });
};

/** Stored scores only: reading them computes nothing. */
export const useFitScores = (jobId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.fitScores(tenantId, jobId),
    queryFn: () => fitScoreApi.getList(tenantId, jobId),
    enabled: !!jobId,
  });
};

/** Scores the candidates without a current score; the answer replaces the stored list. */
export const useScorePipeline = (jobId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => fitScoreApi.score(tenantId, jobId),
    onSuccess: (scores) => queryClient.setQueryData(talentKeys.fitScores(tenantId, jobId), scores),
    meta: { successMessage: t('talent.fitScores.done') },
  });
};

export const useCandidatePipeline = (candidateId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.candidatePipeline(tenantId, candidateId),
    queryFn: () => pipelineApi.getByCandidate(tenantId, candidateId),
  });
};

const usePipelineChanged = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: talentKeys.pipeline(tenantId) });
};

export const useAddToPipeline = () => {
  const tenantId = useTenantId();
  const changed = usePipelineChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: PipelineEntryCreateInput) => pipelineApi.add(tenantId, input),
    onSuccess: changed,
    meta: { successMessage: t('talent.pipeline.added') },
  });
};

export const useChangePipelineStage = () => {
  const tenantId = useTenantId();
  const changed = usePipelineChanged();
  return useMutation({
    mutationFn: ({ id, stage, note }: { id: string; stage: PipelineStage; note: string | null }) =>
      pipelineApi.changeStage(tenantId, id, stage, note),
    onSuccess: changed,
  });
};

export const useRemoveFromPipeline = () => {
  const tenantId = useTenantId();
  const changed = usePipelineChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => pipelineApi.remove(tenantId, id),
    onSuccess: changed,
    meta: { successMessage: t('talent.pipeline.removed') },
  });
};

export const useEvaluations = (entryId: string | null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.evaluations(tenantId, entryId ?? ''),
    queryFn: () => pipelineApi.getEvaluations(tenantId, entryId!),
    enabled: !!entryId,
  });
};

export const useSaveEvaluation = (entryId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: CandidateEvaluationSaveInput) =>
      pipelineApi.saveMyEvaluation(tenantId, entryId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: talentKeys.evaluations(tenantId, entryId) }),
    meta: { successMessage: t('talent.evaluations.saved') },
  });
};

// Search

export const useTalentSearch = () => {
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: ({ criteria, page }: { criteria: TalentSearchCriteria; page: number }) =>
      talentSearchApi.search(tenantId, criteria, pageRequest(page)),
  });
};

export const useJobCandidateSuggestions = (
  jobId: string,
  options: TalentJobSearchOptions,
  page: number,
  enabled: boolean,
) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: talentKeys.jobSuggestions(tenantId, jobId, options, page),
    queryFn: () => talentSearchApi.searchForJob(tenantId, jobId, { ...options, ...pageRequest(page) }),
    placeholderData: keepPreviousData,
    enabled,
  });
};
