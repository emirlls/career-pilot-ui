import { Radar } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '@/shared/ui/States';
import { JobList } from '../components/JobList';
import { usePublishedJobs } from '../queries';

/** Open postings of every company. */
export default function OpeningsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.openings'));
  const [page, setPage] = useState(1);
  const jobs = usePublishedJobs(page);

  return (
    <div>
      <PageHeader
        icon={<Radar />}
        title={t('jobs.openings.title')}
        description={t('jobs.openings.subtitle')}
      />
      <JobList
        query={jobs}
        page={page}
        onPageChange={setPage}
        linkTo={(job) => paths.opening(job.id)}
        empty={{ title: t('jobs.openings.emptyTitle'), description: t('jobs.openings.emptyText') }}
      />
    </div>
  );
}
