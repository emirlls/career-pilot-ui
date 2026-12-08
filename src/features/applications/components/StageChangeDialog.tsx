import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApplicationStage } from '@/shared/domain/enums';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { useChangeStage } from '../queries';
import type { JobApplication } from '../types';

/** Moves an application to another stage with an optional note; shows the stage history below. */
export function StageChangeDialog({
  application,
  onOpenChange,
}: {
  application: JobApplication | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={!!application} onOpenChange={onOpenChange}>
      {application && (
        <StageForm key={application.id} application={application} onOpenChange={onOpenChange} />
      )}
    </Dialog>
  );
}

/** Mounted per opened application, so its fields start from that application without an effect. */
function StageForm({
  application,
  onOpenChange,
}: {
  application: JobApplication;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const change = useChangeStage();
  const [stage, setStage] = useState<ApplicationStage>(application.stage);
  const [note, setNote] = useState('');
  const label = (value: ApplicationStage) => t(`enums.ApplicationStage.${enumName(ApplicationStage, value)}`);

  return (
    <DialogContent
      title={t('applications.stageTitle')}
      description={`${application.position}, ${application.companyName}`}
      dismissible={!change.isPending}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            loading={change.isPending}
            disabled={stage === application.stage}
            onClick={() =>
              change.mutate(
                { id: application.id, stage, note: note.trim() || null },
                { onSuccess: () => onOpenChange(false) },
              )
            }
          >
            {t('applications.moveTo', { stage: label(stage) })}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={t('applications.newStage')}>
          <Select value={stage} onChange={(e) => setStage(Number(e.target.value) as ApplicationStage)}>
            {enumValues(ApplicationStage).map((value) => (
              <option key={value} value={value}>
                {label(value)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('applications.stageNote')}>
          <Textarea rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {application.stageHistory.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">{t('applications.history')}</p>
            <ol className="relative space-y-3 border-l border-border pl-5 text-sm">
              {[...application.stageHistory].reverse().map((entry, index) => (
                <li key={index} className="relative">
                  <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-primary bg-surface" />
                  <p>
                    <span className="font-medium">{label(entry.stage)}</span>{' '}
                    <span className="text-muted">{formatDateTime(entry.changedAt)}</span>
                  </p>
                  {entry.note && <p className="text-muted">{entry.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </DialogContent>
  );
}
