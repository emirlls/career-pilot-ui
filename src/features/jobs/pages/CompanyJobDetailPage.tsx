import { ArrowLeft, Lock, Pencil, Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useTenantId } from '@/features/company/queries';
import { JobCandidateSuggestions } from '@/features/talent/components/JobCandidateSuggestions';
import { JobPipelineBoard } from '@/features/talent/components/JobPipelineBoard';
import { paths } from '@/shared/config/paths';
import { JobStatus } from '@/shared/domain/enums';
import { CandidatePermissions, JobPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Segmented } from '@/shared/ui/Segmented';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { JobFormDialog } from '../components/JobFormDialog';
import { JobMeta } from '../components/JobMeta';
import { RequirementExtraction } from '../components/RequirementExtraction';
import { RequirementsSummary } from '../components/RequirementsSummary';
import { applyRequirements, toJobForm, type JobFormValues } from '../model/jobForm';
import { hasRequirements, jobStatusTone } from '../model/jobStatus';
import { useCloseJob, useJob, usePublishJob } from '../queries';
import type { JobScope } from '../types';

type Tab = 'pipeline' | 'suggestions' | 'details';

export default function CompanyJobDetailPage() {
  const { t } = useTranslation();
  const { jobId = '' } = useParams();
  const confirm = useConfirm();
  const tenantId = useTenantId();
  const scope = useMemo<JobScope>(() => ({ kind: 'company', tenantId }), [tenantId]);
  const job = useJob(scope, jobId);
  const publish = usePublishJob(tenantId);
  const close = useCloseJob(tenantId);
  const [editing, setEditing] = useState<JobFormValues | null>(null);
  const [tab, setTab] = useState<Tab>('pipeline');
  useDocumentTitle(job.data?.title ?? t('nav.companyJobs'));

  if (job.isPending) return <Skeleton className="h-96" />;
  if (job.isError) return <ErrorState error={job.error} onRetry={() => job.refetch()} />;
  const data = job.data;
  const closed = data.status === JobStatus.Closed;

  return (
    <div className="space-y-6">
      <ButtonLink to={paths.companyJobs} variant="ghost" size="sm" className="-ml-2">
        <ArrowLeft /> {t('nav.companyJobs')}
      </ButtonLink>
      <PageHeader
        eyebrow={
          <Badge tone={jobStatusTone[data.status]}>
            {t(`enums.JobStatus.${enumName(JobStatus, data.status)}`)}
          </Badge>
        }
        title={data.title}
        description={data.companyName}
        actions={
          <>
            {!closed && (
              <Can scope="company" permission={JobPermissions.ManageCompany}>
                <Button variant="secondary" onClick={() => setEditing(toJobForm(data))}>
                  <Pencil /> {t('common.edit')}
                </Button>
              </Can>
            )}
            <Can scope="company" permission={JobPermissions.PublishCompany}>
              {data.status === JobStatus.Draft && (
                <Button loading={publish.isPending} onClick={() => publish.mutate(data.id)}>
                  <Send /> {t('jobs.company.publish')}
                </Button>
              )}
              {data.status === JobStatus.Published && (
                <Button
                  variant="secondary"
                  loading={close.isPending}
                  onClick={async () => {
                    const ok = await confirm({
                      title: t('jobs.company.closeTitle'),
                      description: t('jobs.company.closeText'),
                      confirmLabel: t('jobs.company.close'),
                    });
                    if (ok) close.mutate(data.id);
                  }}
                >
                  <Lock /> {t('jobs.company.close')}
                </Button>
              )}
            </Can>
          </>
        }
      />
      <JobMeta job={data} />

      <Segmented
        ariaLabel={t('jobs.company.sections')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'pipeline', label: t('jobs.company.tabs.pipeline') },
          { value: 'suggestions', label: t('jobs.company.tabs.suggestions') },
          { value: 'details', label: t('jobs.company.tabs.details') },
        ]}
      />

      {tab === 'pipeline' && (
        <Can
          scope="company"
          permission={CandidatePermissions.Default}
          fallback={<p className="text-sm text-muted">{t('pages.forbiddenText')}</p>}
        >
          <JobPipelineBoard jobId={data.id} jobTitle={data.title} />
        </Can>
      )}
      {tab === 'suggestions' && (
        <Can
          scope="company"
          permission={CandidatePermissions.Search}
          fallback={<p className="text-sm text-muted">{t('pages.forbiddenText')}</p>}
        >
          <JobCandidateSuggestions jobId={data.id} searchable={hasRequirements(data)} />
        </Can>
      )}
      {tab === 'details' && (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            {!closed && (
              <Can scope="company" permission={JobPermissions.ManageCompany}>
                <RequirementExtraction
                  scope={scope}
                  jobId={data.id}
                  onDraft={(draft) => setEditing(applyRequirements(toJobForm(data), draft))}
                />
              </Can>
            )}
            <Card>
              <CardHeader title={t('jobs.fields.description')} />
              <CardContent>
                <p className="max-w-[70ch] leading-relaxed whitespace-pre-wrap">{data.description}</p>
              </CardContent>
            </Card>
          </div>
          <Card className="h-fit">
            <CardHeader title={t('jobs.requirements')} />
            <CardContent>
              <RequirementsSummary job={data} />
            </CardContent>
          </Card>
        </div>
      )}

      <JobFormDialog
        scope={scope}
        job={data}
        initial={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
    </div>
  );
}
