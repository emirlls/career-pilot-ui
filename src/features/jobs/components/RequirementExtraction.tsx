import { Sparkles, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { JobRequirements } from '@/features/aiTasks/types';
import { isAiTaskQueued, isAiTaskRunning, useAiTask } from '@/features/aiTasks/queries';
import { AiTaskStatus } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { Spinner } from '@/shared/ui/Spinner';
import { useExtractRequirements } from '../queries';
import type { JobScope } from '../types';
import { useFailureReason } from '@/shared/localization/useFailureReason';

/**
 * Asks the local model to draft the requirements from the description. The draft is never saved by itself: the
 * user reviews it in the job form and saves from there.
 */
export function RequirementExtraction({
  scope,
  jobId,
  onDraft,
}: {
  scope: JobScope;
  jobId: string;
  onDraft: (draft: JobRequirements) => void;
}) {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const extract = useExtractRequirements(scope);
  const [taskId, setTaskId] = useState<string | null>(null);
  const task = useAiTask(taskId, scope.kind === 'company' ? scope.tenantId : null);
  const running = extract.isPending || (!!task.data && isAiTaskRunning(task.data.status));
  const queued = !!task.data && isAiTaskQueued(task.data.status);
  const failed = task.data?.status === AiTaskStatus.Failed;
  const draft = task.data?.status === AiTaskStatus.Completed ? task.data.jobRequirements : null;

  return (
    <div className="rounded-2xl border border-primary/25 bg-primary-soft p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Sparkles className="size-4 text-primary" /> {t('jobs.extract.title')}
          </p>
          <p className="mt-0.5 text-muted">
            {queued
              ? t('common.queued')
              : running
                ? t('jobs.extract.running')
                : draft
                  ? t('jobs.extract.ready')
                  : t('jobs.extract.text')}
          </p>
          {failed && (
            <p className="mt-1 flex items-center gap-1.5 text-danger">
              <TriangleAlert className="size-3.5" />{' '}
              {t('jobs.extract.failed', { reason: reason(task.data?.failureCode) })}
            </p>
          )}
        </div>
        {draft ? (
          <Button onClick={() => onDraft(draft)}>{t('jobs.extract.review')}</Button>
        ) : (
          <Button
            variant="secondary"
            disabled={running}
            onClick={() => extract.mutate(jobId, { onSuccess: (created) => setTaskId(created.id) })}
          >
            {running ? <Spinner className="size-4" /> : <Sparkles />}
            {running ? t('jobs.extract.waiting') : t('jobs.extract.start')}
          </Button>
        )}
      </div>
    </div>
  );
}
