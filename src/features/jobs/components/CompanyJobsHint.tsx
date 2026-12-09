import { Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCompanyStore } from '@/features/company/companyStore';
import { companyLabel } from '@/features/company/model/companyLabel';
import { useCompanyNames, useMyMemberships } from '@/features/company/queries';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { companiesForJobs } from '../model/companyJobsHint';

/**
 * Tells a company member on the personal jobs page that jobs saved here are their own notes, and switches to the
 * company whose jobs are published and receive applications.
 */
export function CompanyJobsHint() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const select = useCompanyStore((s) => s.select);
  const memberships = useMyMemberships();
  const names = useCompanyNames();
  const companies = companiesForJobs(memberships.data);

  if (companies.length === 0) return null;

  const switchTo = (tenantId: string) => {
    select(tenantId);
    navigate(paths.companyJobs);
  };

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary-soft px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
        <div>
          <p className="font-medium">{t('jobs.companyHint.title')}</p>
          <p className="text-muted">{t('jobs.companyHint.text')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {companies.map((tenantId) => (
          <Button key={tenantId} variant="secondary" onClick={() => switchTo(tenantId)}>
            {t('jobs.companyHint.switch', { company: companyLabel(tenantId, names[tenantId]) })}
          </Button>
        ))}
      </div>
    </div>
  );
}
