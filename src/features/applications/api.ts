import { CAREER_PILOT, api } from '@/shared/api/http';
import { MAX_PAGE_SIZE, type PagedResult } from '@/shared/api/types';
import type { ApplicationStage } from '@/shared/domain/enums';
import type { JobApplication, JobApplicationSaveInput } from './types';

const base = `${CAREER_PILOT}/job-applications`;

export const applicationApi = {
  /** The board shows every application; the API pages by at most 100. */
  getAll: () => api.get<PagedResult<JobApplication>>(base, { params: { maxResultCount: MAX_PAGE_SIZE } }),
  create: (input: JobApplicationSaveInput) => api.post<JobApplication>(base, input),
  update: (id: string, input: JobApplicationSaveInput) => api.put<JobApplication>(`${base}/${id}`, input),
  changeStage: (id: string, stage: ApplicationStage, note: string | null) =>
    api.post<JobApplication>(`${base}/${id}/stage`, { stage, note }),
  delete: (id: string) => api.delete(`${base}/${id}`),
};
