import { describe, expect, it } from 'vitest';
import { CompanyRole } from '@/shared/domain/enums';
import { companiesForJobs } from './companyJobsHint';

const membership = (tenantId: string, role: CompanyRole) => ({
  tenantId,
  role,
  joinedAt: '2026-12-09T00:00:00Z',
});

describe('companiesForJobs', () => {
  it('lists the companies whose jobs the member may create', () => {
    expect(
      companiesForJobs([
        membership('a', CompanyRole.Owner),
        membership('b', CompanyRole.Recruiter),
        membership('c', CompanyRole.HiringManager),
      ]),
    ).toEqual(['a', 'b', 'c']);
  });

  it('leaves out companies the member may only view', () => {
    expect(companiesForJobs([membership('a', CompanyRole.CompanyViewer)])).toEqual([]);
  });

  it('has nothing to suggest without memberships', () => {
    expect(companiesForJobs(undefined)).toEqual([]);
    expect(companiesForJobs([])).toEqual([]);
  });
});
