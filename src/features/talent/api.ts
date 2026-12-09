import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { PipelineStage } from '@/shared/domain/enums';
import type {
  Candidate,
  CandidateEvaluation,
  CandidateEvaluationSaveInput,
  CandidateFitScore,
  CandidateListFilter,
  CandidateNote,
  CandidateResume,
  CandidateSaveInput,
  PipelineEntry,
  PipelineEntryCreateInput,
  TalentAuditEntry,
  TalentJobSearchOptions,
  TalentSearchCriteria,
  TalentSearchResult,
} from './types';

const candidates = `${CAREER_PILOT}/candidates`;
const pipeline = `${CAREER_PILOT}/talent-pipeline`;

/** Every TalentMatch call runs inside the selected company, so each one carries its tenant id. */
export const candidateApi = {
  getList: (tenantId: string, request: PagedRequest & CandidateListFilter) =>
    api.get<PagedResult<Candidate>>(candidates, { tenantId, params: request }),
  get: (tenantId: string, id: string) => api.get<Candidate>(`${candidates}/${id}`, { tenantId }),
  create: (tenantId: string, input: CandidateSaveInput) =>
    api.post<Candidate>(candidates, input, { tenantId }),
  update: (tenantId: string, id: string, input: CandidateSaveInput) =>
    api.put<Candidate>(`${candidates}/${id}`, input, { tenantId }),
  archive: (tenantId: string, id: string) =>
    api.post<Candidate>(`${candidates}/${id}/archive`, undefined, { tenantId }),
  restore: (tenantId: string, id: string) =>
    api.post<Candidate>(`${candidates}/${id}/restore`, undefined, { tenantId }),
  delete: (tenantId: string, id: string) => api.delete(`${candidates}/${id}`, { tenantId }),
  getAudit: (tenantId: string, id: string, request: PagedRequest) =>
    api.get<PagedResult<TalentAuditEntry>>(`${candidates}/${id}/audit`, { tenantId, params: request }),
};

export const candidateResumeApi = {
  getList: (tenantId: string, candidateId: string) =>
    api.get<CandidateResume[]>(`${candidates}/${candidateId}/resumes`, { tenantId }),
  upload: (tenantId: string, candidateId: string, file: File) => {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.upload<CandidateResume>(`${candidates}/${candidateId}/resumes`, form, { tenantId });
  },
  download: (tenantId: string, candidateId: string, id: string) =>
    api.download(`${candidates}/${candidateId}/resumes/${id}/file`, { tenantId }),
  approve: (tenantId: string, candidateId: string, id: string) =>
    api.post<CandidateResume>(`${candidates}/${candidateId}/resumes/${id}/approve`, undefined, { tenantId }),
  retryAnalysis: (tenantId: string, candidateId: string, id: string) =>
    api.post<CandidateResume>(`${candidates}/${candidateId}/resumes/${id}/retry-analysis`, undefined, {
      tenantId,
    }),
  reindex: (tenantId: string, candidateId: string, id: string) =>
    api.post<CandidateResume>(`${candidates}/${candidateId}/resumes/${id}/reindex`, undefined, { tenantId }),
};

export const candidateNoteApi = {
  getList: (tenantId: string, candidateId: string) =>
    api.get<CandidateNote[]>(`${candidates}/${candidateId}/notes`, { tenantId }),
  create: (tenantId: string, candidateId: string, content: string) =>
    api.post<CandidateNote>(`${candidates}/${candidateId}/notes`, { content }, { tenantId }),
  update: (tenantId: string, candidateId: string, id: string, content: string) =>
    api.put<CandidateNote>(`${candidates}/${candidateId}/notes/${id}`, { content }, { tenantId }),
  delete: (tenantId: string, candidateId: string, id: string) =>
    api.delete(`${candidates}/${candidateId}/notes/${id}`, { tenantId }),
};

export const pipelineApi = {
  add: (tenantId: string, input: PipelineEntryCreateInput) =>
    api.post<PipelineEntry>(pipeline, input, { tenantId }),
  getByJob: (tenantId: string, jobId: string) =>
    api.get<PipelineEntry[]>(`${CAREER_PILOT}/jobs/company/${jobId}/pipeline`, { tenantId }),
  getByCandidate: (tenantId: string, candidateId: string) =>
    api.get<PipelineEntry[]>(`${candidates}/${candidateId}/pipeline`, { tenantId }),
  changeStage: (tenantId: string, id: string, stage: PipelineStage, note: string | null) =>
    api.put<PipelineEntry>(`${pipeline}/${id}/stage`, { stage, note }, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete(`${pipeline}/${id}`, { tenantId }),
  getEvaluations: (tenantId: string, id: string) =>
    api.get<CandidateEvaluation[]>(`${pipeline}/${id}/evaluations`, { tenantId }),
  saveMyEvaluation: (tenantId: string, id: string, input: CandidateEvaluationSaveInput) =>
    api.put<CandidateEvaluation>(`${pipeline}/${id}/evaluations/mine`, input, { tenantId }),
};

export const fitScoreApi = {
  getList: (tenantId: string, jobId: string) =>
    api.get<CandidateFitScore[]>(`${CAREER_PILOT}/jobs/company/${jobId}/fit-scores`, { tenantId }),
  /** Scores the pipeline's candidates without a current score; returns every stored score. */
  score: (tenantId: string, jobId: string) =>
    api.post<CandidateFitScore[]>(`${CAREER_PILOT}/jobs/company/${jobId}/fit-scores`, undefined, {
      tenantId,
    }),
};

export const talentSearchApi = {
  search: (tenantId: string, criteria: TalentSearchCriteria, request: PagedRequest) =>
    api.post<TalentSearchResult>(`${CAREER_PILOT}/talent-search`, { ...criteria, ...request }, { tenantId }),
  /** Ranks the company's candidates against a posting's requirements. */
  searchForJob: (tenantId: string, jobId: string, options: TalentJobSearchOptions & PagedRequest) =>
    api.get<TalentSearchResult>(`${CAREER_PILOT}/jobs/company/${jobId}/candidates`, {
      tenantId,
      params: options,
    }),
};
