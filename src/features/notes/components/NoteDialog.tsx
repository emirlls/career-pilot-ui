import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useJobs } from '@/features/jobs/queries';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { useSaveNote } from '../queries';
import type { CareerNote } from '../types';

export function NoteDialog({
  note,
  open,
  onOpenChange,
}: {
  note?: CareerNote;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const save = useSaveNote();
  const jobs = useJobs({ kind: 'personal' }, 1);

  const schema = useMemo(
    () =>
      z.object({
        title: z
          .string()
          .trim()
          .min(1, t('validation.required'))
          .max(200, t('validation.maxLength', { count: 200 })),
        content: z
          .string()
          .trim()
          .min(1, t('validation.required'))
          .max(8000, t('validation.maxLength', { count: 8000 })),
        jobId: z.string(),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (open) reset({ title: note?.title ?? '', content: note?.content ?? '', jobId: note?.jobId ?? '' });
  }, [open, note, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={note ? t('notes.editTitle') : t('notes.createTitle')}
        description={t('notes.dialogHint')}
        dismissible={!save.isPending}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="note-form" loading={save.isPending}>
              {note ? t('common.saveChanges') : t('notes.create')}
            </Button>
          </>
        }
      >
        <form
          id="note-form"
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit((values) =>
            save.mutate(
              {
                id: note?.id,
                input: {
                  title: values.title.trim(),
                  content: values.content.trim(),
                  jobId: values.jobId || null,
                },
              },
              { onSuccess: () => onOpenChange(false) },
            ),
          )}
        >
          <Field label={t('notes.fields.title')} error={errors.title?.message}>
            <Input autoFocus {...register('title')} />
          </Field>
          <Field label={t('notes.fields.content')} error={errors.content?.message}>
            <Textarea rows={9} {...register('content')} />
          </Field>
          <Field label={t('notes.fields.job')} hint={t('notes.fields.jobHint')}>
            <Select {...register('jobId')}>
              <option value="">{t('notes.fields.noJob')}</option>
              {jobs.data?.items.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}, {job.companyName}
                </option>
              ))}
            </Select>
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
