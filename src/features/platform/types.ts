import type { CompanyInvitation } from '@/features/company/types';
import type { ApplicationStage, CandidateStatus, CompanyRole, JobStatus } from '@/shared/domain/enums';

/** Platform-wide totals; the "new" counts cover the last 30 days. */
export interface PlatformOverview {
  users: number;
  activeUsers: number;
  newUsers: number;
  companies: number;
  newCompanies: number;
  companyJobs: number;
  publishedJobs: number;
  personalJobs: number;
  candidates: number;
  resumeDocuments: number;
  jobApplications: number;
}

export interface PlatformCompany {
  id: string;
  name: string;
  creationTime: string;
  activeMembers: number;
  jobs: number;
  candidates: number;
}

export interface PlatformCompanyMember {
  userId: string;
  userName: string | null;
  email: string | null;
  fullName: string | null;
  role: CompanyRole;
  joinedAt: string;
  isActive: boolean;
}

export interface PlatformCompanyDetail {
  company: PlatformCompany;
  members: PlatformCompanyMember[];
  jobs: PlatformJob[];
}

export interface PlatformCompanyCreateInput {
  name: string;
  ownerEmail: string;
}

export interface PlatformCompanyCreated {
  company: PlatformCompany;
  ownerInvitation: CompanyInvitation;
}

export interface PlatformUser {
  id: string;
  userName: string;
  email: string | null;
  name: string | null;
  surname: string | null;
  isActive: boolean;
  emailConfirmed: boolean;
  creationTime: string;
}

export interface PlatformUserMembership {
  tenantId: string;
  companyName: string | null;
  role: CompanyRole;
  joinedAt: string;
}

export interface PlatformResumeDocument {
  id: string;
  fileName: string;
  sizeInBytes: number;
  uploadedAt: string;
  isDefault: boolean;
}

export interface PlatformJobApplication {
  id: string;
  position: string;
  companyName: string;
  stage: ApplicationStage;
  appliedAt: string | null;
  creationTime: string;
}

export interface PlatformUserDetail {
  user: PlatformUser;
  memberships: PlatformUserMembership[];
  resumes: PlatformResumeDocument[];
  applications: PlatformJobApplication[];
  personalJobs: number;
}

export interface PlatformJob {
  id: string;
  title: string;
  companyName: string;
  tenantId: string | null;
  /** The owning company; null for a job an individual saved for themselves. */
  tenantName: string | null;
  ownerUserId: string | null;
  ownerUserName: string | null;
  status: JobStatus;
  location: string | null;
  publishedAt: string | null;
  creationTime: string;
}

export interface PlatformCandidate {
  id: string;
  tenantId: string;
  tenantName: string | null;
  fullName: string;
  email: string | null;
  headline: string | null;
  status: CandidateStatus;
  creationTime: string;
}

export interface PlatformCandidateResume {
  id: string;
  version: number;
  fileName: string;
  sizeInBytes: number;
  uploadedAt: string;
}

export interface PlatformTextFilter {
  filter?: string;
}

export interface PlatformJobFilter extends PlatformTextFilter {
  status?: JobStatus;
  isPersonal?: boolean;
  tenantId?: string;
}

export interface PlatformCandidateFilter extends PlatformTextFilter {
  tenantId?: string;
}
