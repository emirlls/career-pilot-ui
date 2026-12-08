import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { useSaveApplication } from '../queries';
import type { JobApplication } from '../types';

/** Prefill from a saved job: the application keeps a link to it. */
export interface ApplicationPrefill {
  jobId: string;
  position: string;
  companyName: string;
  jobUrl: string | null;
}

const dateInput = (value: string | null | undefined) => (value ? value.slice(0, 10) : '');
const toIso = (value: string) => (value ? new Date(`${value}T12:00:00`).toISOString() : null);

export function ApplicationFormDialog({
  application,
  prefill,
  open,
  onOpenChange,
}: {
  application?: JobApplication;
  prefill?: ApplicationPrefill;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const save = useSaveApplication();

  const schema = useMemo(() => {
    const max = (count: number) => t('validation.maxLength', { count });
    return z.object({
      position: z.string().trim().min(1, t('validation.required')).max(200, max(200)),
      companyName: z.string().trim().min(1, t('validation.required')).max(200, max(200)),
      source: z.string().max(120, max(120)),
      jobUrl: z.union([z.literal(''), z.url(t('validation.url')).max(2048, max(2048))]),
      notes: z.string().max(5000, max(5000)),
      appliedAt: z.string(),
      followUpAt: z.string(),
    });
  }, [t]);
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!open) return;
    reset({
      position: application?.position ?? prefill?.position ?? '',
      companyName: application?.companyName ?? prefill?.companyName ?? '',
      source: application?.source ?? '',
      jobUrl: application?.jobUrl ?? prefill?.jobUrl ?? '',
      notes: application?.notes ?? '',
      appliedAt:
        dateInput(application?.appliedAt) || (application ? '' : new Date().toISOString().slice(0, 10)),
      followUpAt: dateInput(application?.followUpAt),
    });
  }, [open, application, prefill, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={application ? t('applications.editTitle') : t('applications.createTitle')}
        dismissible={!save.isPending}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="application-form" loading={save.isPending}>
              {application ? t('common.saveChanges') : t('applications.create')}
            </Button>
          </>
        }
      >
        <form
          id="application-form"
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit((values) =>
            save.mutate(
              {
                id: application?.id,
                input: {
                  jobId: application?.jobId ?? prefill?.jobId ?? null,
                  position: values.position.trim(),
                  companyName: values.companyName.trim(),
                  source: values.source.trim() || null,
                  jobUrl: values.jobUrl.trim() || null,
                  notes: values.notes.trim() || null,
                  appliedAt: toIso(values.appliedAt),
                  followUpAt: toIso(values.followUpAt),
                },
              },
              { onSuccess: () => onOpenChange(false) },
            ),
          )}
        >
          <Field label={t('applications.fields.position')} error={errors.position?.message}>
            <Input autoFocus {...register('position')} />
          </Field>
          <Field label={t('applications.fields.company')} error={errors.companyName?.message}>
            <Input {...register('companyName')} />
          </Field>
          <Field label={t('applications.fields.appliedAt')}>
            <Input type="date" {...register('appliedAt')} />
          </Field>
          <Field label={t('applications.fields.followUpAt')} hint={t('applications.fields.followUpHint')}>
            <Input type="date" {...register('followUpAt')} />
          </Field>
          <Field label={t('applications.fields.source')} error={errors.source?.message}>
            <Input placeholder={t('applications.fields.sourcePlaceholder')} {...register('source')} />
          </Field>
          <Field label={t('applications.fields.jobUrl')} error={errors.jobUrl?.message}>
            <Input type="url" placeholder="https://" {...register('jobUrl')} />
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('applications.fields.notes')}
            error={errors.notes?.message}
          >
            <Textarea rows={4} {...register('notes')} />
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
