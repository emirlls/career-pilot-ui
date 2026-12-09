import type { CompanyRole } from '@/shared/domain/enums';

export interface CompanyMembership {
  tenantId: string;
  role: CompanyRole;
  joinedAt: string;
}

export interface CompanyInvitation {
  id: string;
  tenantId: string;
  email: string;
  role: CompanyRole;
  expiresAt: string;
  isAccepted: boolean;
  isRevoked: boolean;
  /** The raw token, returned only when the invitation is created. */
  token: string | null;
  /** Whether the link was mailed to the invited address; known only when the invitation is created. */
  emailSent?: boolean | null;
}

export interface CompanyInvitationCreateInput {
  email: string;
  role: CompanyRole;
  validityHours?: number | null;
}
