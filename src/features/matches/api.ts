import { CAREER_PILOT, api } from '@/shared/api/http';
import { MAX_PAGE_SIZE, type PagedResult } from '@/shared/api/types';
import type { JobMatch } from './types';

const base = `${CAREER_PILOT}/job-matches`;

export const matchApi = {
  /** Matches the default resume unless one is given; the resume needs an approved analysis. */
  create: (jobId: string, resumeDocumentId?: string | null) =>
    api.post<JobMatch>(`${CAREER_PILOT}/jobs/personal/${jobId}/matches`, {
      resumeDocumentId: resumeDocumentId ?? null,
    }),
  get: (id: string) => api.get<JobMatch>(`${base}/${id}`),
  getForJob: (jobId: string) =>
    api.get<PagedResult<JobMatch>>(base, { params: { jobId, maxResultCount: MAX_PAGE_SIZE } }),
  delete: (id: string) => api.delete(`${base}/${id}`),
};
