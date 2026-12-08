import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { CareerNote, CareerNoteSaveInput } from './types';

const base = `${CAREER_PILOT}/career-notes`;

export const noteApi = {
  getList: (request: PagedRequest & { filter?: string; jobId?: string }) =>
    api.get<PagedResult<CareerNote>>(base, { params: request }),
  create: (input: CareerNoteSaveInput) => api.post<CareerNote>(base, input),
  update: (id: string, input: CareerNoteSaveInput) => api.put<CareerNote>(`${base}/${id}`, input),
  delete: (id: string) => api.delete(`${base}/${id}`),
};
