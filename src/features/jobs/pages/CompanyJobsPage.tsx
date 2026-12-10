import { BriefcaseBusiness, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCompanyStore } from '@/features/company/companyStore';
import { useTenantId } from '@/features/company/queries';
import { paths } from '@/shared/config/paths';
import { JobPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { PageHeader } from '@/shared/ui/States';
import { JobFormDialog } from '../components/JobFormDialog';
import { JobList } from '../components/JobList';
import { useJobs } from '../queries';
import type { JobScope } from '../types';

export default function CompanyJobsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.companyJobs'));
  const navigate = useNavigate();
  const tenantId = useTenantId();
  const selectCompany = useCompanyStore((s) => s.select);
  const scope = useMemo<JobScope>(() => ({ kind: 'company', tenantId }), [tenantId]);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const jobs = useJobs(scope, page);

  const addButton = (
    <Can scope="company" permission={JobPermissions.ManageCompany}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('jobs.company.add')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader
        icon={<BriefcaseBusiness />}
        title={t('jobs.company.title')}
        description={t('jobs.company.subtitle')}
        actions={addButton}
      />
      <JobList
        query={jobs}
        page={page}
        onPageChange={setPage}
        linkTo={(job) => paths.companyJob(job.id)}
        showStatus
        emptyAction={addButton}
      />
      <JobFormDialog
        scope={scope}
        open={creating}
        onOpenChange={setCreating}
        onSaved={(job) => {
          // The job may have been saved to another of the member's companies: open it there.
          if (job.tenantId) selectCompany(job.tenantId);
          navigate(paths.companyJob(job.id));
        }}
      />
    </div>
  );
}
