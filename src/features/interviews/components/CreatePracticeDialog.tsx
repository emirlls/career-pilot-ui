import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useJobs } from '@/features/jobs/queries';
import { InterviewLanguage } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { useCreatePractice } from '../queries';
import type { InterviewPractice } from '../types';

/** API bounds (InterviewPracticeConstants). */
const MIN_QUESTIONS = 3;
const MAX_QUESTIONS = 10;
const DEFAULT_QUESTIONS = 5;

/** Questions come from a saved job (its title is the role) or from a role the user types. */
interface CreatePracticeProps {
  onOpenChange: (open: boolean) => void;
  onCreated: (practice: InterviewPractice) => void;
}

export function CreatePracticeDialog({ open, ...props }: CreatePracticeProps & { open: boolean }) {
  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      {open && <CreatePracticeForm {...props} />}
    </Dialog>
  );
}

/** Mounted each time the dialog opens; the language starts from the interface language. */
function CreatePracticeForm({ onOpenChange, onCreated }: CreatePracticeProps) {
  const { t, i18n } = useTranslation();
  const create = useCreatePractice();
  const jobs = useJobs({ kind: 'personal' }, 1);
  const [jobId, setJobId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [count, setCount] = useState(DEFAULT_QUESTIONS);
  const [language, setLanguage] = useState<InterviewLanguage>(
    i18n.resolvedLanguage === 'en' ? InterviewLanguage.English : InterviewLanguage.Turkish,
  );

  const valid = !!jobId || targetRole.trim().length > 0;

  return (
    <DialogContent
      title={t('interviews.createTitle')}
      description={t('interviews.createText')}
      dismissible={!create.isPending}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            loading={create.isPending}
            disabled={!valid}
            onClick={() =>
              create.mutate(
                {
                  jobId: jobId || null,
                  targetRole: targetRole.trim() || null,
                  questionCount: count,
                  language,
                },
                {
                  onSuccess: (practice) => {
                    onOpenChange(false);
                    onCreated(practice);
                  },
                },
              )
            }
          >
            {t('interviews.prepare')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={t('interviews.fields.job')} hint={t('interviews.fields.jobHint')}>
          <Select value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="">{t('interviews.fields.noJob')}</option>
            {jobs.data?.items.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}, {job.companyName}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label={t('interviews.fields.role')}
          hint={jobId ? t('interviews.fields.roleOptional') : undefined}
        >
          <Input value={targetRole} maxLength={200} onChange={(e) => setTargetRole(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('interviews.fields.count', { count })}>
            <input
              type="range"
              min={MIN_QUESTIONS}
              max={MAX_QUESTIONS}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="h-10 w-full accent-[var(--primary)]"
            />
          </Field>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t('interviews.fields.language')}</span>
            <Segmented
              ariaLabel={t('interviews.fields.language')}
              value={language}
              onChange={setLanguage}
              options={[
                { value: InterviewLanguage.Turkish, label: t('enums.InterviewLanguage.Turkish') },
                { value: InterviewLanguage.English, label: t('enums.InterviewLanguage.English') },
              ]}
            />
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
