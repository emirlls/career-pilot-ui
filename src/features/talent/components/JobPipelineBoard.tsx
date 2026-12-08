import { ClipboardCheck, MoreHorizontal, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { PipelineStage } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { PIPELINE_EXITS, PIPELINE_FLOW, groupByPipelineStage } from '../model/pipeline';
import { useCandidate, useJobPipeline, useRemoveFromPipeline } from '../queries';
import type { PipelineEntry } from '../types';
import { AddToPipelineDialog } from './AddToPipelineDialog';
import { EvaluationDialog } from './EvaluationDialog';
import { PipelineStageDialog } from './PipelineStageDialog';

/** Pipeline entries carry only the candidate id; the name comes from the (cached) candidate. */
function useCandidateName(candidateId: string) {
  const candidate = useCandidate(candidateId);
  return candidate.data?.fullName ?? null;
}

function EntryCard({
  entry,
  onMove,
  onEvaluate,
}: {
  entry: PipelineEntry;
  onMove: (name: string) => void;
  onEvaluate: (name: string) => void;
}) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const remove = useRemoveFromPipeline();
  const name = useCandidateName(entry.candidateId);
  const label = name ?? t('talent.pipeline.loadingName');

  return (
    <li className="rounded-xl border border-border bg-surface p-3 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-pop">
      <div className="flex items-start gap-2.5">
        <Avatar name={label} size="sm" />
        <div className="min-w-0 flex-1">
          <Link
            to={paths.candidate(entry.candidateId)}
            className="block truncate text-sm font-medium hover:text-primary"
          >
            {label}
          </Link>
          <p className="text-xs text-subtle">
            {formatRelative(entry.lastModificationTime ?? entry.creationTime)}
          </p>
        </div>
        <Menu>
          <MenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={t('common.actions')}>
              <MoreHorizontal />
            </Button>
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem onSelect={() => onEvaluate(label)}>
              <ClipboardCheck /> {t('talent.evaluations.open')}
            </MenuItem>
            <Can scope="company" permission={CandidatePermissions.ManagePipeline}>
              <MenuItem onSelect={() => onMove(label)}>
                <Shuffle /> {t('talent.pipeline.move')}
              </MenuItem>
              <MenuItem
                tone="danger"
                onSelect={async () => {
                  const ok = await confirm({
                    title: t('talent.pipeline.removeTitle'),
                    description: t('talent.pipeline.removeText'),
                    confirmLabel: t('talent.pipeline.remove'),
                    tone: 'danger',
                  });
                  if (ok) remove.mutate(entry.id);
                }}
              >
                <Trash2 /> {t('talent.pipeline.remove')}
              </MenuItem>
            </Can>
          </MenuContent>
        </Menu>
      </div>
    </li>
  );
}

/** A posting's candidates by stage, as a horizontally scrolling board; closed stages are hidden by default. */
export function JobPipelineBoard({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const { t } = useTranslation();
  const entries = useJobPipeline(jobId);
  const [showClosed, setShowClosed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState<{ entry: PipelineEntry; name: string } | null>(null);
  const [evaluating, setEvaluating] = useState<{ entry: PipelineEntry; name: string } | null>(null);

  const stages: PipelineStage[] = showClosed ? [...PIPELINE_FLOW, ...PIPELINE_EXITS] : [...PIPELINE_FLOW];
  const groups = groupByPipelineStage(entries.data ?? []);

  return (
    <section>
      <SectionTitle
        action={
          <div className="flex items-center gap-3">
            <Switch
              checked={showClosed}
              onCheckedChange={setShowClosed}
              label={t('talent.pipeline.showClosed')}
            />
            <Can scope="company" permission={CandidatePermissions.ManagePipeline}>
              <Button size="sm" onClick={() => setAdding(true)}>
                <Plus /> {t('talent.pipeline.addCandidate')}
              </Button>
            </Can>
          </div>
        }
      >
        {t('talent.pipeline.boardTitle')}
      </SectionTitle>

      {entries.isPending ? (
        <Skeleton className="h-56" />
      ) : entries.isError ? (
        <ErrorState error={entries.error} onRetry={() => entries.refetch()} />
      ) : entries.data.length === 0 ? (
        <EmptyState title={t('talent.pipeline.emptyTitle')} description={t('talent.pipeline.emptyText')} />
      ) : (
        <div className="scrollbar-thin -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3">
          {stages.map((stage) => {
            const items = groups.get(stage) ?? [];
            return (
              <div
                key={stage}
                className={cn(
                  'flex w-[min(16rem,80vw)] shrink-0 snap-start flex-col rounded-[1.25rem] border border-border/60 bg-surface-2/60 p-2.5',
                  stage === PipelineStage.Hired && 'bg-success-soft/50',
                )}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-sm font-medium">
                    {t(`enums.PipelineStage.${enumName(PipelineStage, stage)}`)}
                  </span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted tabular shadow-card">
                    {items.length}
                  </span>
                </div>
                <ul className="space-y-2">
                  {items.map((entry) => (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      onMove={(name) => setMoving({ entry, name })}
                      onEvaluate={(name) => setEvaluating({ entry, name })}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <AddToPipelineDialog jobId={jobId} open={adding} onOpenChange={setAdding} />
      <PipelineStageDialog
        entry={moving?.entry ?? null}
        subtitle={moving ? `${moving.name}, ${jobTitle}` : undefined}
        onOpenChange={(open) => !open && setMoving(null)}
      />
      <EvaluationDialog
        entry={evaluating?.entry ?? null}
        subtitle={evaluating ? `${evaluating.name}, ${jobTitle}` : undefined}
        onOpenChange={(open) => !open && setEvaluating(null)}
      />
    </section>
  );
}
