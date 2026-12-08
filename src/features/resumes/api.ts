import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { ParsedResume } from '@/shared/domain/resume';
import type { ResumeDocument, ResumeParse, ResumeParseApproveInput, ResumeParseSummary } from './types';

const documents = `${CAREER_PILOT}/resume-documents`;
const parses = `${CAREER_PILOT}/resume-parses`;

export const resumeApi = {
  getList: (request: PagedRequest) => api.get<PagedResult<ResumeDocument>>(documents, { params: request }),
  get: (id: string) => api.get<ResumeDocument>(`${documents}/${id}`),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file, file.name);
    return api.upload<ResumeDocument>(documents, form);
  },
  download: (id: string) => api.download(`${documents}/${id}/file`),
  setDefault: (id: string) => api.post<ResumeDocument>(`${documents}/${id}/default`),
  delete: (id: string) => api.delete(`${documents}/${id}`),

  getParses: (documentId: string) => api.get<ResumeParseSummary[]>(`${documents}/${documentId}/parses`),
  /** Queues a new analysis version. */
  createParse: (documentId: string) => api.post<ResumeParse>(`${documents}/${documentId}/parses`),
  getParse: (id: string) => api.get<ResumeParse>(`${parses}/${id}`),
  updateDraft: (id: string, result: ParsedResume) =>
    api.put<ResumeParse>(`${parses}/${id}/draft`, { result }),
  approve: (id: string, input: ResumeParseApproveInput) =>
    api.post<ResumeParse>(`${parses}/${id}/approve`, input),
};
