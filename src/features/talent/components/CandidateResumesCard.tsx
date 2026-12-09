import { CheckCircle2, Download, FileText, RefreshCw, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { ParsedResumeView } from '@/features/resumes/components/ParsedResumeView';
import { ResumeDropZone } from '@/features/resumes/components/ResumeDropZone';
import { parseStatusTone } from '@/features/resumes/model/parseStatus';
import { CandidateIndexStatus, ResumeParseStatus } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { formatFileSize } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { indexStatusTone } from '../model/pipeline';
import {
  useCandidateResumeAction,
  useCandidateResumes,
  useDownloadCandidateResume,
  useUploadCandidateResume,
} from '../queries';
import type { CandidateResume } from '../types';
import { useFailureReason } from '@/shared/localization/useFailureReason';

function ResumeRow({ candidateId, resume }: { candidateId: string; resume: CandidateResume }) {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const action = useCandidateResumeAction(candidateId);
  const download = useDownloadCandidateResume(candidateId);
  const busy = action.isPending ? action.variables?.action : null;
  const canApprove = resume.parseStatus === ResumeParseStatus.Completed;
  const canRetry = resume.parseStatus === ResumeParseStatus.Failed;
  const canReindex =
    resume.parseStatus === ResumeParseStatus.Approved &&
    (resume.indexStatus === CandidateIndexStatus.Failed ||
      resume.indexStatus === CandidateIndexStatus.NotIndexed);

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{resume.fileName}</p>
            <p className="text-xs text-muted">
              {t('talent.resumes.versionLine', {
                version: resume.version,
                size: formatFileSize(resume.sizeInBytes),
                date: formatDateTime(resume.uploadedAt),
              })}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {resume.isCurrent && <Badge tone="accent">{t('talent.resumes.current')}</Badge>}
              <Badge tone={parseStatusTone[resume.parseStatus]}>
                {t(`enums.ResumeParseStatus.${enumName(ResumeParseStatus, resume.parseStatus)}`)}
              </Badge>
              {resume.parseStatus === ResumeParseStatus.Approved && (
                <Badge tone={indexStatusTone[resume.indexStatus]}>
                  {t(`enums.CandidateIndexStatus.${enumName(CandidateIndexStatus, resume.indexStatus)}`)}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            loading={download.isPending}
            onClick={() => download.mutate(resume)}
            aria-label={t('talent.resumes.download', { name: resume.fileName })}
          >
            <Download />
          </Button>
          <Can scope="company" permission={CandidatePermissions.Manage}>
            {canApprove && (
              <Button
                size="sm"
                loading={busy === 'approve'}
                onClick={() => action.mutate({ id: resume.id, action: 'approve' })}
              >
                <CheckCircle2 /> {t('talent.resumes.approve')}
              </Button>
            )}
            {canRetry && (
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'retryAnalysis'}
                onClick={() => action.mutate({ id: resume.id, action: 'retryAnalysis' })}
              >
                <RotateCcw /> {t('talent.resumes.retry')}
              </Button>
            )}
            {canReindex && (
              <Button
                variant="secondary"
                size="sm"
                loading={busy === 'reindex'}
                onClick={() => action.mutate({ id: resume.id, action: 'reindex' })}
              >
                <RefreshCw /> {t('talent.resumes.reindex')}
              </Button>
            )}
          </Can>
        </div>
      </div>
      {(resume.failureCode || resume.indexFailureCode) && (
        <p className="text-sm text-danger">
          {t('talent.resumes.failure', { reason: reason(resume.failureCode ?? resume.indexFailureCode) })}
        </p>
      )}
      {canApprove && <p className="text-sm text-muted">{t('talent.resumes.approveHint')}</p>}
      {resume.result && (
        <details className="rounded-xl border border-border bg-surface-2/40 px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">{t('talent.resumes.showAnalysis')}</summary>
          <div className="mt-4">
            <ParsedResumeView result={resume.result} />
          </div>
        </details>
      )}
    </li>
  );
}

export function CandidateResumesCard({ candidateId }: { candidateId: string }) {
  const { t } = useTranslation();
  const resumes = useCandidateResumes(candidateId);
  const upload = useUploadCandidateResume(candidateId);

  return (
    <Card>
      <CardHeader title={t('talent.resumes.title')} description={t('talent.resumes.subtitle')} />
      <CardContent className="space-y-5">
        <Can scope="company" permission={CandidatePermissions.Manage}>
          <ResumeDropZone onFile={(file) => upload.mutate(file)} uploading={upload.isPending} />
        </Can>
        {resumes.isPending ? (
          <Skeleton className="h-24" />
        ) : resumes.isError ? (
          <ErrorState error={resumes.error} onRetry={() => resumes.refetch()} />
        ) : resumes.data.length === 0 ? (
          <p className="text-sm text-muted">{t('talent.resumes.empty')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {resumes.data.map((resume) => (
              <ResumeRow key={resume.id} candidateId={candidateId} resume={resume} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
