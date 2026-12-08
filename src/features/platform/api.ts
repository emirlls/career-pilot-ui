import { CAREER_PILOT, api } from '@/shared/api/http';
import type { PagedRequest, PagedResult } from '@/shared/api/types';
import type {
  PlatformCandidate,
  PlatformCandidateFilter,
  PlatformCandidateResume,
  PlatformCompany,
  PlatformCompanyCreated,
  PlatformCompanyCreateInput,
  PlatformCompanyDetail,
  PlatformJob,
  PlatformJobFilter,
  PlatformOverview,
  PlatformTextFilter,
  PlatformUser,
  PlatformUserDetail,
} from './types';

const platform = `${CAREER_PILOT}/platform`;

/** Platform administration runs on the host side: no call carries a company tenant. */
export const platformApi = {
  getOverview: () => api.get<PlatformOverview>(`${platform}/overview`),

  getCompanies: (request: PagedRequest & PlatformTextFilter) =>
    api.get<PagedResult<PlatformCompany>>(`${platform}/companies`, { params: request }),
  getCompany: (id: string) => api.get<PlatformCompanyDetail>(`${platform}/companies/${id}`),
  createCompany: (input: PlatformCompanyCreateInput) =>
    api.post<PlatformCompanyCreated>(`${platform}/companies`, input),
  deleteCompany: (id: string) => api.delete(`${platform}/companies/${id}`),

  getUsers: (request: PagedRequest & PlatformTextFilter) =>
    api.get<PagedResult<PlatformUser>>(`${platform}/users`, { params: request }),
  getUser: (id: string) => api.get<PlatformUserDetail>(`${platform}/users/${id}`),
  setUserActivation: (id: string, isActive: boolean) =>
    api.put<PlatformUser>(`${platform}/users/${id}/activation`, { isActive }),
  deleteUser: (id: string) => api.delete(`${platform}/users/${id}`),
  downloadResume: (resumeId: string) => api.download(`${platform}/resume-documents/${resumeId}/file`),

  getJobs: (request: PagedRequest & PlatformJobFilter) =>
    api.get<PagedResult<PlatformJob>>(`${platform}/jobs`, { params: request }),
  closeJob: (id: string) => api.post<PlatformJob>(`${platform}/jobs/${id}/close`),
  deleteJob: (id: string) => api.delete(`${platform}/jobs/${id}`),

  getCandidates: (request: PagedRequest & PlatformCandidateFilter) =>
    api.get<PagedResult<PlatformCandidate>>(`${platform}/candidates`, { params: request }),
  getCandidateResumes: (id: string) =>
    api.get<PlatformCandidateResume[]>(`${platform}/candidates/${id}/resumes`),
  downloadCandidateResume: (id: string, resumeId: string) =>
    api.download(`${platform}/candidates/${id}/resumes/${resumeId}/file`),
  deleteCandidate: (id: string) => api.delete(`${platform}/candidates/${id}`),
};
