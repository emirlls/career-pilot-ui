import { CheckCircle2, Download, RefreshCw, ScanSearch, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { ResumeParseStatus } from '@/shared/domain/enums';
import { ResumeDocumentPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Segmented } from '@/shared/ui/Segmented';
import { Spinner } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { ApproveParseDialog } from '../components/ApproveParseDialog';
import { ParsedResumeView } from '../components/ParsedResumeView';
import { describeAppliedFields } from '../model/appliedFields';
import {
  hasFirstResult,
  isParseQueued,
  isParseRunning,
  latestParse,
  parseStatusTone,
} from '../model/parseStatus';
import { useAnalyseResume, useDownloadResume, useResume, useResumeParse, useResumeParses } from '../queries';
import { useFailureReason } from '@/shared/localization/useFailureReason';

function ParsePanel({ parseId }: { parseId: string }) {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const parse = useResumeParse(parseId);
  const [approving, setApproving] = useState(false);

  if (parse.isPending) return <Skeleton className="h-80" />;
  if (parse.isError) return <ErrorState error={parse.error} onRetry={() => parse.refetch()} />;

  const data = parse.data;
  if (hasFirstResult(data) && data.result) {
    return (
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary-soft px-4 py-3 text-sm">
          <Spinner className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="font-medium">{t('resumes.firstResultTitle')}</p>
            <p className="text-muted">{t('resumes.firstResultText')}</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <ParsedResumeView result={data.result} historyPending />
          </CardContent>
        </Card>
      </div>
    );
  }
  if (isParseRunning(data.status)) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
          <Spinner className="size-7 text-primary" />
          <p className="font-display text-xl font-semibold">{t('resumes.analysing')}</p>
          <p className="max-w-md text-sm text-muted">
            {isParseQueued(data.status) ? t('common.queued') : t('resumes.analysingText')}
          </p>
        </CardContent>
      </Card>
    );
  }
  if (data.status === ResumeParseStatus.Failed || !data.result) {
    return (
      <EmptyState
        icon={<TriangleAlert />}
        title={t('resumes.analysisFailed')}
        description={t('resumes.analysisFailedText', { reason: reason(data.failureCode) })}
      />
    );
  }

  return (
    <div className="space-y-6">
      {data.status === ResumeParseStatus.Approved ? (
        <div className="flex items-start gap-3 rounded-2xl border border-success/30 bg-success-soft px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
          <div>
            <p className="font-medium">{t('resumes.approvedTitle')}</p>
            <p className="text-muted">
              {data.profileAppliedAt
                ? t('resumes.appliedAt', {
                    date: formatDateTime(data.profileAppliedAt),
                    fields: describeAppliedFields(data.profileAppliedFields, t),
                  })
                : t('resumes.approvedText')}
            </p>
          </div>
        </div>
      ) : (
        <Can permission={ResumeDocumentPermissions.Parse}>
          <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <p className="font-medium">{t('resumes.reviewTitle')}</p>
              <p className="text-muted">{t('resumes.reviewText')}</p>
            </div>
            <Button onClick={() => setApproving(true)}>{t('resumes.approve')}</Button>
          </div>
          <ApproveParseDialog
            parseId={data.id}
            result={data.result}
            open={approving}
            onOpenChange={setApproving}
          />
        </Can>
      )}
      <Card>
        <CardContent className="p-6">
          <ParsedResumeView result={data.result} />
        </CardContent>
      </Card>
      <p className="text-xs text-subtle">
        {t('resumes.modelInfo', { model: data.modelName ?? '–', prompt: data.promptVersion ?? '–' })}
      </p>
    </div>
  );
}

export default function ResumeDetailPage() {
  const { t } = useTranslation();
  const { resumeId = '' } = useParams();
  const resume = useResume(resumeId);
  const parses = useResumeParses(resumeId);
  const analyse = useAnalyseResume();
  const download = useDownloadResume();
  const [selected, setSelected] = useState<string | null>(null);
  useDocumentTitle(resume.data?.fileName ?? t('nav.resumes'));

  if (resume.isPending) return <Skeleton className="h-96" />;
  if (resume.isError) return <ErrorState error={resume.error} onRetry={() => resume.refetch()} />;

  const latest = latestParse(parses.data);
  const current = parses.data?.find((p) => p.id === selected) ?? latest;
  const running = !!latest && isParseRunning(latest.status);

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.resumes, label: t('nav.resumes') }}
        title={resume.data.fileName}
        description={t('resumes.uploadedAt', { date: formatDateTime(resume.data.uploadedAt) })}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => download.mutate(resume.data)}
              loading={download.isPending}
            >
              <Download /> {t('common.download')}
            </Button>
            <Can permission={ResumeDocumentPermissions.Parse}>
              <Button onClick={() => analyse.mutate(resumeId)} loading={analyse.isPending} disabled={running}>
                {latest ? <RefreshCw /> : <ScanSearch />}
                {latest ? t('resumes.reanalyse') : t('resumes.analyse')}
              </Button>
            </Can>
          </>
        }
      />

      {parses.isPending ? (
        <Skeleton className="h-80" />
      ) : parses.isError ? (
        <ErrorState error={parses.error} onRetry={() => parses.refetch()} />
      ) : !current ? (
        <EmptyState
          icon={<ScanSearch />}
          title={t('resumes.notAnalysedTitle')}
          description={t('resumes.notAnalysedText')}
        />
      ) : (
        <>
          {parses.data.length > 1 && (
            <div className="flex flex-wrap items-center gap-3">
              <Segmented
                ariaLabel={t('resumes.versions')}
                value={current.id}
                onChange={setSelected}
                options={[...parses.data]
                  .sort((a, b) => b.version - a.version)
                  .map((p) => ({ value: p.id, label: t('resumes.version', { version: p.version }) }))}
              />
              <Badge tone={parseStatusTone[current.status]}>
                {t(`enums.ResumeParseStatus.${enumName(ResumeParseStatus, current.status)}`)}
              </Badge>
            </div>
          )}
          <ParsePanel key={current.id} parseId={current.id} />
        </>
      )}
    </div>
  );
}
