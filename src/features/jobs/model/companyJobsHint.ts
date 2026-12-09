import type { CompanyMembership } from '@/features/company/types';
import { CompanyRole } from '@/shared/domain/enums';

/**
 * The companies a member may create jobs for (every role but viewer, as the API grants them). The personal jobs page
 * points these members to the company: jobs saved there are the user's own notes and are never published.
 */
export const companiesForJobs = (memberships: CompanyMembership[] | undefined): string[] =>
  (memberships ?? []).filter((m) => m.role !== CompanyRole.CompanyViewer).map((m) => m.tenantId);
