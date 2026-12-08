import { ClipboardCheck, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useTenantId } from '@/features/company/queries';
import { useJobOptions } from '@/features/jobs/queries';
import { paths } from '@/shared/config/paths';
import { PipelineStage } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { isExitStage } from '../model/pipeline';
import { useCandidatePipeline, useRemoveFromPipeline } from '../queries';
import type { PipelineEntry } from '../types';
import { AddToPipelineDialog } from './AddToPipelineDialog';
import { EvaluationDialog } from './EvaluationDialog';
import { PipelineStageDialog } from './PipelineStageDialog';

/** The postings a candidate is on, with their stage; stage changes and evaluations open in dialogs. */
export function CandidatePipelineCard({
  candidateId,
  candidateName,
}: {
  candidateId: string;
  candidateName: string;
}) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const tenantId = useTenantId();
  const entries = useCandidatePipeline(candidateId);
  const jobs = useJobOptions({ kind: 'company', tenantId });
  const remove = useRemoveFromPipeline();
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState<PipelineEntry | null>(null);
  const [evaluating, setEvaluating] = useState<PipelineEntry | null>(null);
  const jobTitle = (jobId: string) =>
    jobs.data?.find((job) => job.id === jobId)?.title ?? t('talent.pipeline.unknownJob');

  return (
    <Card>
      <CardHeader
        title={t('talent.pipeline.title')}
        description={t('talent.pipeline.subtitle')}
        actions={
          <Can scope="company" permission={CandidatePermissions.ManagePipeline}>
            <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
              <Plus /> {t('talent.pipeline.addToJob')}
            </Button>
          </Can>
        }
      />
      <CardContent>
        {entries.isPending ? (
          <Skeleton className="h-20" />
        ) : entries.isError ? (
          <ErrorState error={entries.error} onRetry={() => entries.refetch()} />
        ) : entries.data.length === 0 ? (
          <p className="text-sm text-muted">{t('talent.pipeline.emptyForCandidate')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {entries.data.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <Link to={paths.companyJob(entry.jobId)} className="font-medium hover:text-primary">
                    {jobTitle(entry.jobId)}
                  </Link>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge
                      tone={
                        isExitStage(entry.stage)
                          ? 'neutral'
                          : entry.stage === PipelineStage.Hired
                            ? 'success'
                            : 'primary'
                      }
                    >
                      {t(`enums.PipelineStage.${enumName(PipelineStage, entry.stage)}`)}
                    </Badge>
                    <span className="text-xs text-subtle">
                      {formatRelative(entry.lastModificationTime ?? entry.creationTime)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="ghost" size="sm" onClick={() => setEvaluating(entry)}>
                    <ClipboardCheck /> {t('talent.evaluations.open')}
                  </Button>
                  <Can scope="company" permission={CandidatePermissions.ManagePipeline}>
                    <Button variant="ghost" size="sm" onClick={() => setMoving(entry)}>
                      <Shuffle /> {t('talent.pipeline.move')}
                    </Button>
                    <Button
                      variant="danger-ghost"
                      size="icon-sm"
                      aria-label={t('talent.pipeline.remove')}
                      onClick={async () => {
                        const ok = await confirm({
                          title: t('talent.pipeline.removeTitle'),
                          description: t('talent.pipeline.removeText'),
                          confirmLabel: t('talent.pipeline.remove'),
                          tone: 'danger',
                        });
                        if (ok) remove.mutate(entry.id);
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </Can>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <AddToPipelineDialog candidateId={candidateId} open={adding} onOpenChange={setAdding} />
      <PipelineStageDialog
        entry={moving}
        subtitle={moving ? `${candidateName}, ${jobTitle(moving.jobId)}` : undefined}
        onOpenChange={(open) => !open && setMoving(null)}
      />
      <EvaluationDialog
        entry={evaluating}
        subtitle={evaluating ? `${candidateName}, ${jobTitle(evaluating.jobId)}` : undefined}
        onOpenChange={(open) => !open && setEvaluating(null)}
      />
    </Card>
  );
}
