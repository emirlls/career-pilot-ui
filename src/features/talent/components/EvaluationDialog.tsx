import { Plus, Star, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useCurrentUser } from '@/features/auth/queries';
import { EvaluationRecommendation } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { TALENT_LIMITS as L } from '../model/limits';
import { recommendationTone } from '../model/pipeline';
import { useEvaluations, useSaveEvaluation } from '../queries';
import type { CandidateEvaluation, EvaluationCriterion, PipelineEntry } from '../types';

function Rating({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange?: (value: number) => void;
  label: string;
}) {
  return (
    <span className="inline-flex" role={onChange ? 'radiogroup' : 'img'} aria-label={label}>
      {Array.from({ length: L.maxRating }, (_, i) => i + 1).map((n) => {
        const star = (
          <Star className={cn('size-4', n <= value ? 'fill-accent text-accent' : 'text-border-strong')} />
        );
        return onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={String(n)}
            onClick={() => onChange(n)}
            className="rounded p-0.5 focus-visible:outline-2 focus-visible:outline-primary"
          >
            {star}
          </button>
        ) : (
          <span key={n} className="p-0.5">
            {star}
          </span>
        );
      })}
    </span>
  );
}

function EvaluationSummary({ evaluation, mine }: { evaluation: CandidateEvaluation; mine: boolean }) {
  const { t } = useTranslation();
  return (
    <li className="space-y-2 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={recommendationTone[evaluation.recommendation]}>
          {t(
            `enums.EvaluationRecommendation.${enumName(EvaluationRecommendation, evaluation.recommendation)}`,
          )}
        </Badge>
        <span className="text-xs text-subtle">
          {mine ? t('talent.evaluations.mine') : t('talent.evaluations.teammate')},{' '}
          {formatDateTime(evaluation.lastModificationTime ?? evaluation.creationTime)}
        </span>
      </div>
      <p className="text-sm whitespace-pre-wrap">{evaluation.summary}</p>
      {evaluation.criteria.length > 0 && (
        <ul className="space-y-1.5 text-sm">
          {evaluation.criteria.map((criterion) => (
            <li key={criterion.name} className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span className="font-medium">{criterion.name}</span>
              <Rating
                value={criterion.rating}
                label={t('talent.evaluations.ratingOf', { rating: criterion.rating })}
              />
              {criterion.comment && <span className="w-full text-muted">{criterion.comment}</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function EvaluationForm({
  entryId,
  mine,
  onSaved,
}: {
  entryId: string;
  mine: CandidateEvaluation | null;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveEvaluation(entryId);
  const [recommendation, setRecommendation] = useState<EvaluationRecommendation>(
    mine?.recommendation ?? EvaluationRecommendation.Neutral,
  );
  const [summary, setSummary] = useState(mine?.summary ?? '');
  const [criteria, setCriteria] = useState<EvaluationCriterion[]>(mine?.criteria ?? []);

  const update = (index: number, patch: Partial<EvaluationCriterion>) =>
    setCriteria((list) => list.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  const valid = summary.trim().length > 0 && criteria.every((c) => c.name.trim().length > 0);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{t('talent.evaluations.recommendation')}</p>
        <Segmented
          className="flex w-full flex-wrap"
          ariaLabel={t('talent.evaluations.recommendation')}
          value={recommendation}
          onChange={setRecommendation}
          options={enumValues(EvaluationRecommendation).map((value) => ({
            value,
            label: t(`enums.EvaluationRecommendation.${enumName(EvaluationRecommendation, value)}`),
          }))}
        />
      </div>
      <Field label={t('talent.evaluations.summary')}>
        <Textarea
          rows={4}
          maxLength={L.evaluationSummary}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </Field>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('talent.evaluations.criteria')}</p>
        {criteria.map((criterion, index) => (
          <div
            key={index}
            className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1fr_auto_auto]"
          >
            <Input
              value={criterion.name}
              maxLength={L.criterionName}
              placeholder={t('talent.evaluations.criterionName')}
              aria-label={t('talent.evaluations.criterionName')}
              onChange={(e) => update(index, { name: e.target.value })}
            />
            <Rating
              value={criterion.rating}
              onChange={(rating) => update(index, { rating })}
              label={t('talent.evaluations.rating')}
            />
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('common.remove')}
              onClick={() => setCriteria((list) => list.filter((_, i) => i !== index))}
            >
              <X />
            </Button>
            <Input
              className="sm:col-span-3"
              value={criterion.comment ?? ''}
              maxLength={L.criterionComment}
              placeholder={t('talent.evaluations.criterionComment')}
              aria-label={t('talent.evaluations.criterionComment')}
              onChange={(e) => update(index, { comment: e.target.value || null })}
            />
          </div>
        ))}
        {criteria.length < L.maxCriteria && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCriteria((list) => [...list, { name: '', rating: 3, comment: null }])}
          >
            <Plus /> {t('talent.evaluations.addCriterion')}
          </Button>
        )}
      </div>
      <div className="flex justify-end">
        <Button
          loading={save.isPending}
          disabled={!valid}
          onClick={() =>
            save.mutate(
              {
                recommendation,
                summary: summary.trim(),
                criteria: criteria.map((c) => ({
                  name: c.name.trim(),
                  rating: c.rating,
                  comment: c.comment?.trim() || null,
                })),
              },
              { onSuccess: onSaved },
            )
          }
        >
          {mine ? t('talent.evaluations.update') : t('talent.evaluations.save')}
        </Button>
      </div>
    </div>
  );
}

/** Team evaluations of one pipeline entry; each member keeps one evaluation, which they can update. */
export function EvaluationDialog({
  entry,
  subtitle,
  onOpenChange,
}: {
  entry: PipelineEntry | null;
  subtitle?: string;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={!!entry} onOpenChange={onOpenChange}>
      {entry && <EvaluationsContent key={entry.id} entry={entry} subtitle={subtitle} />}
    </Dialog>
  );
}

function EvaluationsContent({ entry, subtitle }: { entry: PipelineEntry; subtitle?: string }) {
  const { t } = useTranslation();
  const evaluations = useEvaluations(entry.id);
  const userId = useCurrentUser()?.id;
  const [editing, setEditing] = useState(false);
  const mine = evaluations.data?.find((e) => e.evaluatorUserId === userId) ?? null;

  return (
    <DialogContent size="lg" title={t('talent.evaluations.title')} description={subtitle}>
      {evaluations.isPending ? (
        <Skeleton className="h-40" />
      ) : evaluations.isError ? (
        <ErrorState error={evaluations.error} onRetry={() => evaluations.refetch()} />
      ) : (
        <div className="space-y-5">
          <Can scope="company" permission={CandidatePermissions.Evaluate}>
            {editing || !mine ? (
              <EvaluationForm
                key={mine?.id ?? 'new'}
                entryId={entry.id}
                mine={mine}
                onSaved={() => setEditing(false)}
              />
            ) : (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                {t('talent.evaluations.editMine')}
              </Button>
            )}
          </Can>
          {evaluations.data.length === 0 ? (
            <p className="text-sm text-muted">{t('talent.evaluations.empty')}</p>
          ) : (
            <ul className="space-y-3">
              {evaluations.data.map((evaluation) => (
                <EvaluationSummary
                  key={evaluation.id}
                  evaluation={evaluation}
                  mine={evaluation.id === mine?.id}
                />
              ))}
            </ul>
          )}
        </div>
      )}
    </DialogContent>
  );
}
