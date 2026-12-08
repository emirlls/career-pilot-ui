import { CAREER_PILOT, api } from '@/shared/api/http';
import type { CompanyInvitation, CompanyInvitationCreateInput, CompanyMembership } from './types';

export const companyApi = {
  /** Active memberships in every company; personal context. */
  getMyMemberships: () => api.get<CompanyMembership[]>(`${CAREER_PILOT}/company-memberships/mine`),

  invite: (tenantId: string, input: CompanyInvitationCreateInput) =>
    api.post<CompanyInvitation>(`${CAREER_PILOT}/company-invitations`, input, { tenantId }),

  revokeInvitation: (tenantId: string, id: string) =>
    api.delete(`${CAREER_PILOT}/company-invitations/${id}`, { tenantId }),

  /** The invitation's token identifies the company; the user's confirmed email must match the invitation. */
  accept: (token: string) =>
    api.post<CompanyMembership>(`${CAREER_PILOT}/company-invitations/accept`, { token }),
};
