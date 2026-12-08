import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type { InterviewPractice, InterviewPracticeCreateInput } from './types';

const base = `${CAREER_PILOT}/interview-practices`;

export const interviewApi = {
  getList: (request: PagedRequest) => api.get<PagedResult<InterviewPractice>>(base, { params: request }),
  get: (id: string) => api.get<InterviewPractice>(`${base}/${id}`),
  create: (input: InterviewPracticeCreateInput) => api.post<InterviewPractice>(base, input),
  /** Answering again replaces the earlier answer and its feedback. */
  answer: (id: string, questionId: string, answer: string) =>
    api.post<InterviewPractice>(`${base}/${id}/questions/${questionId}/answer`, { answer }),
  delete: (id: string) => api.delete(`${base}/${id}`),
};
