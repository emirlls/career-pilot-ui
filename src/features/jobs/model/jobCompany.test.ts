import { describe, expect, it } from 'vitest';
import { CompanyRole } from '@/shared/domain/enums';
import { jobCompanyChoices } from './jobCompany';

const membership = (tenantId: string, role: CompanyRole) => ({
  tenantId,
  role,
  joinedAt: '2026-12-09T00:00:00Z',
});

const memberships = [
  membership('a', CompanyRole.Owner),
  membership('b', CompanyRole.Recruiter),
  membership('c', CompanyRole.CompanyViewer),
];

describe('jobCompanyChoices', () => {
  it('offers the companies the member may create jobs for, by their names', () => {
    expect(jobCompanyChoices(memberships, { a: 'Acme', b: 'Beta' })).toEqual([
      { tenantId: 'a', name: 'Acme' },
      { tenantId: 'b', name: 'Beta' },
    ]);
  });

  it('keeps a company whose name has not loaded yet, without a name', () => {
    expect(jobCompanyChoices([membership('a', CompanyRole.Owner)], {})).toEqual([
      { tenantId: 'a', name: null },
    ]);
  });

  it("offers only the job's own company when editing, since a job cannot move between companies", () => {
    expect(jobCompanyChoices(memberships, { a: 'Acme', b: 'Beta' }, 'b')).toEqual([
      { tenantId: 'b', name: 'Beta' },
    ]);
  });
});
