import type { AiTask } from '@/features/aiTasks/types';
import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { Job, JobSaveInput, JobScope } from './types';

const base = (scope: JobScope) => `${CAREER_PILOT}/jobs/${scope.kind}`;
const tenant = (scope: JobScope) => (scope.kind === 'company' ? scope.tenantId : null);

export const jobApi = {
  getList: (scope: JobScope, request: PagedRequest) =>
    api.get<PagedResult<Job>>(base(scope), { tenantId: tenant(scope), params: request }),
  get: (scope: JobScope, id: string) => api.get<Job>(`${base(scope)}/${id}`, { tenantId: tenant(scope) }),
  create: (scope: JobScope, input: JobSaveInput) =>
    api.post<Job>(base(scope), input, { tenantId: tenant(scope) }),
  update: (scope: JobScope, id: string, input: JobSaveInput) =>
    api.put<Job>(`${base(scope)}/${id}`, input, { tenantId: tenant(scope) }),
  /** Open postings of every company; read-only, whatever company is selected. */
  getPublishedList: (request: PagedRequest) =>
    api.get<PagedResult<Job>>(`${CAREER_PILOT}/jobs/published`, { params: request }),
  getPublished: (id: string) => api.get<Job>(`${CAREER_PILOT}/jobs/published/${id}`),
  /** Personal jobs only; company postings are closed instead. */
  delete: (id: string) => api.delete(`${CAREER_PILOT}/jobs/personal/${id}`),
  publish: (tenantId: string, id: string) =>
    api.post<Job>(`${CAREER_PILOT}/jobs/company/${id}/publish`, undefined, { tenantId }),
  /** A draft of the company with the content of one of the user's own saved jobs. */
  copyToCompany: (tenantId: string, personalJobId: string) =>
    api.post<Job>(`${CAREER_PILOT}/jobs/company/from-personal/${personalJobId}`, undefined, { tenantId }),
  close: (tenantId: string, id: string) =>
    api.post<Job>(`${CAREER_PILOT}/jobs/company/${id}/close`, undefined, { tenantId }),
  /** Queues an AI task that drafts the requirements from the description; nothing is saved automatically. */
  extractRequirements: (scope: JobScope, id: string) =>
    api.post<AiTask>(`${base(scope)}/${id}/requirement-extraction`, undefined, { tenantId: tenant(scope) }),
};
