import type { CompanyMembership } from '@/features/company/types';
import { companiesForJobs } from './companyJobsHint';

export interface JobCompanyChoice {
  tenantId: string;
  /** Null while the company's name is loading. */
  name: string | null;
}

/**
 * The companies a company job can be saved to: those the member may create jobs for, or only the job's own company
 * when editing, since a job cannot move between companies.
 */
export const jobCompanyChoices = (
  memberships: CompanyMembership[] | undefined,
  names: Record<string, string | null>,
  jobTenantId?: string,
): JobCompanyChoice[] =>
  (jobTenantId ? [jobTenantId] : companiesForJobs(memberships)).map((tenantId) => ({
    tenantId,
    name: names[tenantId] ?? null,
  }));
