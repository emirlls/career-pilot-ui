import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { JobApplicationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { ApplyCard } from '../components/ApplyCard';
import { JobMatchesCard } from '../components/JobMatchesCard';
import { JobMeta } from '../components/JobMeta';
import { hasRequirements } from '../model/jobStatus';
import { RequirementsSummary } from '../components/RequirementsSummary';
import { usePublishedJob } from '../queries';

/** A company's open posting, with the user's application to it. */
export default function OpeningDetailPage() {
  const { t } = useTranslation();
  const { jobId = '' } = useParams();
  const job = usePublishedJob(jobId);
  useDocumentTitle(job.data?.title ?? t('nav.openings'));

  if (job.isPending) return <Skeleton className="h-96" />;
  if (job.isError) return <ErrorState error={job.error} onRetry={() => job.refetch()} />;
  const data = job.data;

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.openings, label: t('nav.openings') }}
        eyebrow={data.companyName}
        title={data.title}
      >
        <JobMeta job={data} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title={t('jobs.fields.description')} />
          <CardContent>
            <p className="max-w-[70ch] leading-relaxed whitespace-pre-wrap">{data.description}</p>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Can permission={JobApplicationPermissions.Manage}>
            <ApplyCard job={data} />
          </Can>
          <JobMatchesCard jobId={data.id} matchable={hasRequirements(data)} source="opening" />
          <Card>
            <CardHeader title={t('jobs.requirements')} />
            <CardContent>
              <RequirementsSummary job={data} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
