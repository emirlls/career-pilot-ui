import { Briefcase, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { JobPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { PageHeader } from '@/shared/ui/States';
import { CompanyJobsHint } from '../components/CompanyJobsHint';
import { JobFormDialog } from '../components/JobFormDialog';
import { JobList } from '../components/JobList';
import { useJobs } from '../queries';
import type { JobScope } from '../types';

const scope: JobScope = { kind: 'personal' };

export default function JobsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.jobs'));
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const jobs = useJobs(scope, page);

  const addButton = (
    <Can permission={JobPermissions.ManagePersonal}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('jobs.add')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader
        icon={<Briefcase />}
        title={t('jobs.title')}
        description={t('jobs.subtitle')}
        actions={addButton}
      />
      <CompanyJobsHint />
      <JobList
        query={jobs}
        page={page}
        onPageChange={setPage}
        linkTo={(job) => paths.job(job.id)}
        emptyAction={addButton}
      />
      <JobFormDialog
        scope={scope}
        open={creating}
        onOpenChange={setCreating}
        onSaved={(job) => navigate(paths.job(job.id))}
      />
    </div>
  );
}
