import { Trash2, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useJob, usePublishedJob } from '@/features/jobs/queries';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Spinner } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { MatchReportView } from '../components/MatchReportView';
import { isMatchQueued, isMatchRunning, useDeleteMatch, useJobMatch } from '../queries';
import { useFailureReason } from '@/shared/localization/useFailureReason';

export default function MatchPage() {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const { matchId = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const match = useJobMatch(matchId);
  // A match of a company's opening links back to the opening; one reached without the hint (from the dashboard, say)
  // is looked up among the openings once it is not one of the user's saved jobs.
  const [search] = useSearchParams();
  const jobId = match.data?.jobId ?? '';
  const ofOpening = search.get('source') === 'opening';
  const personalJob = useJob({ kind: 'personal' }, ofOpening ? '' : jobId);
  const openingJob = usePublishedJob(ofOpening || personalJob.isError ? jobId : '');
  const fromOpening = ofOpening || personalJob.isError;
  const job = fromOpening ? openingJob : personalJob;
  const remove = useDeleteMatch();
  useDocumentTitle(t('matches.title'));

  if (match.isPending) return <Skeleton className="h-96" />;
  if (match.isError) return <ErrorState error={match.error} onRetry={() => match.refetch()} />;

  const data = match.data;
  const backTo = fromOpening ? paths.opening(data.jobId) : paths.job(data.jobId);

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: backTo, label: job.data?.title ?? t('nav.jobs') }}
        title={t('matches.title')}
        description={
          job.data
            ? t('matches.subtitle', {
                job: job.data.title,
                company: job.data.companyName,
                date: formatDateTime(data.creationTime),
              })
            : formatDateTime(data.creationTime)
        }
        actions={
          <Button
            variant="danger-ghost"
            onClick={async () => {
              const ok = await confirm({
                title: t('matches.deleteTitle'),
                description: t('matches.deleteText'),
                confirmLabel: t('common.delete'),
                tone: 'danger',
              });
              if (ok) remove.mutate(data.id, { onSuccess: () => navigate(backTo, { replace: true }) });
            }}
          >
            <Trash2 /> {t('common.delete')}
          </Button>
        }
      />
      {isMatchRunning(data.status) ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Spinner className="size-7 text-primary" />
            <p className="font-display text-xl font-semibold">{t('matches.running')}</p>
            <p className="max-w-md text-sm text-muted">
              {isMatchQueued(data.status) ? t('common.queued') : t('matches.runningText')}
            </p>
          </CardContent>
        </Card>
      ) : !data.report ? (
        <EmptyState
          icon={<TriangleAlert />}
          title={t('matches.failed')}
          description={t('matches.failedText', { reason: reason(data.failureCode) })}
        />
      ) : (
        <Card>
          <CardContent className="p-6">
            <MatchReportView report={data.report} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
