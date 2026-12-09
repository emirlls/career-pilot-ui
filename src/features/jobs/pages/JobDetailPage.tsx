import { ExternalLink, KanbanSquare, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { ApplicationFormDialog } from '@/features/applications/components/ApplicationFormDialog';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { JobApplicationPermissions, JobPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CopyToCompanyButton } from '../components/CopyToCompanyButton';
import { JobFormDialog } from '../components/JobFormDialog';
import { JobMatchesCard } from '../components/JobMatchesCard';
import { JobMeta } from '../components/JobMeta';
import { RequirementExtraction } from '../components/RequirementExtraction';
import { RequirementsSummary } from '../components/RequirementsSummary';
import { applyRequirements, toJobForm, type JobFormValues } from '../model/jobForm';
import { hasRequirements } from '../model/jobStatus';
import { useDeleteJob, useJob } from '../queries';
import type { JobScope } from '../types';

const scope: JobScope = { kind: 'personal' };

export default function JobDetailPage() {
  const { t } = useTranslation();
  const { jobId = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const job = useJob(scope, jobId);
  const remove = useDeleteJob();
  const [editing, setEditing] = useState<JobFormValues | null>(null);
  const [applying, setApplying] = useState(false);
  useDocumentTitle(job.data?.title ?? t('nav.jobs'));

  if (job.isPending) return <Skeleton className="h-96" />;
  if (job.isError) return <ErrorState error={job.error} onRetry={() => job.refetch()} />;
  const data = job.data;

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.jobs, label: t('nav.jobs') }}
        eyebrow={data.companyName}
        title={data.title}
        actions={
          <>
            <CopyToCompanyButton jobId={data.id} />
            <Can permission={JobApplicationPermissions.Manage}>
              <Button variant="secondary" onClick={() => setApplying(true)}>
                <KanbanSquare /> {t('jobs.trackApplication')}
              </Button>
            </Can>
            <Can permission={JobPermissions.ManagePersonal}>
              <Button variant="secondary" onClick={() => setEditing(toJobForm(data))}>
                <Pencil /> {t('common.edit')}
              </Button>
              <Button
                variant="danger-ghost"
                size="icon"
                aria-label={t('common.delete')}
                onClick={async () => {
                  const ok = await confirm({
                    title: t('jobs.deleteTitle'),
                    description: t('jobs.deleteText'),
                    confirmLabel: t('common.delete'),
                    tone: 'danger',
                  });
                  if (ok)
                    remove.mutate(data.id, { onSuccess: () => navigate(paths.jobs, { replace: true }) });
                }}
              >
                <Trash2 />
              </Button>
            </Can>
          </>
        }
      >
        <JobMeta job={data} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Can permission={JobPermissions.ManagePersonal}>
            <RequirementExtraction
              scope={scope}
              jobId={data.id}
              onDraft={(draft) => setEditing(applyRequirements(toJobForm(data), draft))}
            />
          </Can>
          <Card>
            <CardHeader title={t('jobs.fields.description')} />
            <CardContent>
              <p className="max-w-[70ch] leading-relaxed whitespace-pre-wrap">{data.description}</p>
              {data.sourceUrl && (
                <a
                  href={data.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <ExternalLink className="size-3.5" /> {t('jobs.openSource')}
                </a>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={t('jobs.requirements')} />
            <CardContent>
              <RequirementsSummary job={data} />
            </CardContent>
          </Card>
          <JobMatchesCard jobId={data.id} matchable={hasRequirements(data)} />
        </div>
      </div>

      <JobFormDialog
        scope={scope}
        job={data}
        initial={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
      <ApplicationFormDialog
        prefill={{
          jobId: data.id,
          position: data.title,
          companyName: data.companyName,
          jobUrl: data.sourceUrl,
        }}
        open={applying}
        onOpenChange={setApplying}
      />
    </div>
  );
}
