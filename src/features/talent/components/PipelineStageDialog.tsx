import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PipelineStage } from '@/shared/domain/enums';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { TALENT_LIMITS } from '../model/limits';
import { useChangePipelineStage } from '../queries';
import type { PipelineEntry } from '../types';

interface StageDialogProps {
  subtitle?: string;
  onOpenChange: (open: boolean) => void;
}

/** Moves a pipeline entry to another stage with an optional note; the stage history is listed below. */
export function PipelineStageDialog({ entry, ...props }: StageDialogProps & { entry: PipelineEntry | null }) {
  return (
    <Dialog open={!!entry} onOpenChange={props.onOpenChange}>
      {entry && <StageForm key={entry.id} entry={entry} {...props} />}
    </Dialog>
  );
}

/** Mounted per opened entry, so its fields start from that entry without syncing state in an effect. */
function StageForm({ entry, subtitle, onOpenChange }: StageDialogProps & { entry: PipelineEntry }) {
  const { t } = useTranslation();
  const change = useChangePipelineStage();
  const [stage, setStage] = useState<PipelineStage>(entry.stage);
  const [note, setNote] = useState('');
  const label = (value: PipelineStage) => t(`enums.PipelineStage.${enumName(PipelineStage, value)}`);

  return (
    <DialogContent
      title={t('talent.pipeline.stageTitle')}
      description={subtitle}
      dismissible={!change.isPending}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            loading={change.isPending}
            disabled={stage === entry.stage}
            onClick={() =>
              change.mutate(
                { id: entry.id, stage, note: note.trim() || null },
                { onSuccess: () => onOpenChange(false) },
              )
            }
          >
            {t('talent.pipeline.moveTo', { stage: label(stage) })}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={t('talent.pipeline.newStage')}>
          <Select value={stage} onChange={(e) => setStage(Number(e.target.value) as PipelineStage)}>
            {enumValues(PipelineStage).map((value) => (
              <option key={value} value={value}>
                {label(value)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('talent.pipeline.stageNote')}>
          <Textarea
            rows={2}
            maxLength={TALENT_LIMITS.stageNote}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        {entry.history.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">{t('talent.pipeline.history')}</p>
            <ol className="relative space-y-3 border-l border-border pl-5 text-sm">
              {[...entry.history].reverse().map((item, index) => (
                <li key={index} className="relative">
                  <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-primary bg-surface" />
                  <p>
                    <span className="font-medium">{label(item.stage)}</span>{' '}
                    <span className="text-muted">{formatDateTime(item.changedAt)}</span>
                  </p>
                  {item.note && <p className="text-muted">{item.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </DialogContent>
  );
}
