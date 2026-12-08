import { Ban, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { jobStatusTone } from '@/features/jobs/model/jobStatus';
import { JobStatus } from '@/shared/domain/enums';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { useClosePlatformJob, useDeletePlatformJob } from '../queries';
import type { PlatformJob } from '../types';

/** One job with its owner (a company or an individual) and the administrator's actions. */
export function PlatformJobRow({ job }: { job: PlatformJob }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const close = useClosePlatformJob();
  const remove = useDeletePlatformJob();

  const owner = job.tenantId
    ? (job.tenantName ?? t('platform.deletedCompany'))
    : t('platform.jobs.personalOf', { user: job.ownerUserName ?? '—' });

  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{job.title}</p>
        <p className="truncate text-sm text-muted">
          {[job.companyName, job.location].filter(Boolean).join(', ')}
        </p>
        <p className="mt-0.5 text-xs text-subtle">
          {owner}, {formatDate(job.creationTime)}
        </p>
      </div>
      <Badge tone={jobStatusTone[job.status]}>
        {t(`enums.JobStatus.${enumName(JobStatus, job.status)}`)}
      </Badge>
      <div className="flex gap-1">
        {job.status === JobStatus.Published && (
          <Can permission={PlatformPermissions.Manage}>
            <Button
              variant="ghost"
              size="sm"
              loading={close.isPending}
              onClick={async () => {
                const ok = await confirm({
                  title: t('platform.jobs.closeTitle'),
                  description: t('platform.jobs.closeText', { title: job.title }),
                  confirmLabel: t('platform.jobs.close'),
                });
                if (ok) close.mutate(job.id);
              }}
            >
              <Ban /> {t('platform.jobs.close')}
            </Button>
          </Can>
        )}
        <Can permission={PlatformPermissions.Delete}>
          <Button
            variant="danger-ghost"
            size="sm"
            loading={remove.isPending}
            aria-label={t('common.delete')}
            onClick={async () => {
              const ok = await confirm({
                title: t('platform.jobs.deleteTitle'),
                description: t('platform.jobs.deleteText', { title: job.title }),
                confirmLabel: t('common.delete'),
                tone: 'danger',
              });
              if (ok) remove.mutate(job.id);
            }}
          >
            <Trash2 />
          </Button>
        </Can>
      </div>
    </li>
  );
}
