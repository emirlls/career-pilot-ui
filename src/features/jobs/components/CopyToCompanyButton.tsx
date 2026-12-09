import { Building2, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCompanyStore } from '@/features/company/companyStore';
import { companyLabel } from '@/features/company/model/companyLabel';
import { useCompanyNames, useMyMemberships } from '@/features/company/queries';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { companiesForJobs } from '../model/companyJobsHint';
import { useCopyJobToCompany } from '../queries';

/**
 * Copies a saved job into a company the user may create jobs for, as a draft, and opens it there to be reviewed and
 * published. The saved job stays as it is.
 */
export function CopyToCompanyButton({ jobId }: { jobId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const select = useCompanyStore((s) => s.select);
  const memberships = useMyMemberships();
  const names = useCompanyNames();
  const copy = useCopyJobToCompany();
  const companies = companiesForJobs(memberships.data);

  if (companies.length === 0) return null;

  const copyTo = (tenantId: string) =>
    copy.mutate(
      { tenantId, jobId },
      {
        onSuccess: (draft) => {
          select(tenantId);
          navigate(paths.companyJob(draft.id));
        },
      },
    );

  if (companies.length === 1) {
    const [tenantId] = companies;
    return (
      <Button variant="secondary" loading={copy.isPending} onClick={() => copyTo(tenantId!)}>
        <Building2 /> {t('jobs.copyToCompany.action')}
      </Button>
    );
  }

  return (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="secondary" loading={copy.isPending}>
          <Building2 /> {t('jobs.copyToCompany.action')} <ChevronDown />
        </Button>
      </MenuTrigger>
      <MenuContent align="end" className="w-64">
        {companies.map((tenantId) => (
          <MenuItem key={tenantId} icon={<Building2 />} onSelect={() => copyTo(tenantId)}>
            {companyLabel(tenantId, names[tenantId])}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
