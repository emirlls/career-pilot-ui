import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { companyLabel } from '@/features/company/model/companyLabel';
import { useCompanyNames, useMyMemberships } from '@/features/company/queries';
import { EmploymentType, JobStatus, JobWorkMode } from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { TagInput } from '@/shared/ui/TagInput';
import { jobCompanyChoices } from '../model/jobCompany';
import { emptyJobForm, fromJobForm, isOpenOn, type JobFormValues } from '../model/jobForm';
import { useSaveJob } from '../queries';
import type { Job, JobScope } from '../types';

/**
 * Create or edit a job; `initial` pre-fills it (an existing job, or one with an AI requirements draft applied).
 * A personal job names its company freely; a company job is saved to one of the member's companies, chosen from a
 * list (fixed to the job's own company when editing) and named after it.
 */
export function JobFormDialog({
  scope,
  job,
  initial,
  open,
  onOpenChange,
  onSaved,
}: {
  scope: JobScope;
  job?: Job;
  initial?: JobFormValues;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (job: Job) => void;
}) {
  const { t } = useTranslation();
  const memberships = useMyMemberships();
  const names = useCompanyNames();
  const ownTenantId = job?.tenantId ?? (scope.kind === 'company' ? scope.tenantId : null);
  // Another company the member picked for a new job; cleared when the dialog closes.
  const [pickedTenantId, setPickedTenantId] = useState<string | null>(null);
  const tenantId = pickedTenantId ?? ownTenantId;
  const companies =
    scope.kind === 'company' ? jobCompanyChoices(memberships.data, names, job?.tenantId ?? undefined) : [];
  const companyName = companies.find((c) => c.tenantId === tenantId)?.name ?? '';
  const saveScope = useMemo<JobScope>(
    () => (scope.kind === 'company' && tenantId ? { kind: 'company', tenantId } : scope),
    [scope, tenantId],
  );
  const save = useSaveJob(saveScope);

  const published = job?.status === JobStatus.Published;
  const schema = useMemo(() => {
    const max = (count: number) => t('validation.maxLength', { count });
    const years = z
      .string()
      .refine(
        (v) => v.trim() === '' || (Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 80),
        t('validation.years'),
      );
    return z
      .object({
        title: z.string().trim().min(1, t('validation.required')).max(200, max(200)),
        companyName: z.string().trim().min(1, t('validation.required')).max(200, max(200)),
        description: z.string().trim().min(1, t('validation.required')).max(30000, max(30000)),
        requiredSkills: z.array(z.string()).max(100),
        preferredSkills: z.array(z.string()).max(100),
        languageRequirements: z.array(z.string()).max(30),
        minimumExperienceYears: years,
        maximumExperienceYears: years,
        location: z.string().max(200, max(200)),
        workMode: z.custom<JobWorkMode>((v) => typeof v === 'number'),
        employmentType: z.custom<EmploymentType>((v) => typeof v === 'number'),
        closingAt: z.string(),
        sourceUrl: z.union([z.literal(''), z.url(t('validation.url')).max(2048, max(2048))]),
      })
      .refine(
        (v) =>
          v.minimumExperienceYears.trim() === '' ||
          v.maximumExperienceYears.trim() === '' ||
          Number(v.minimumExperienceYears) <= Number(v.maximumExperienceYears),
        { path: ['maximumExperienceYears'], message: t('validation.rangeOrder') },
      )
      .refine((v) => !published || isOpenOn(v.closingAt, new Date()), {
        path: ['closingAt'],
        message: t('validation.closingDatePassed'),
      });
  }, [t, published]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<JobFormValues>({ resolver: zodResolver(schema), defaultValues: initial ?? emptyJobForm() });

  useEffect(() => {
    if (open) reset(initial ?? emptyJobForm());
  }, [open, initial, reset]);

  // A company job carries the chosen company's name rather than one typed by hand; runs after the reset above.
  useEffect(() => {
    if (open && scope.kind === 'company') setValue('companyName', companyName);
  }, [open, scope.kind, companyName, setValue]);

  const removeLabel = (tag: string) => t('common.removeItem', { item: tag });
  const changeOpen = (next: boolean) => {
    if (!next) setPickedTenantId(null);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent
        size="lg"
        title={job ? t('jobs.editTitle') : t('jobs.createTitle')}
        description={
          scope.kind === 'personal'
            ? t('jobs.personalFormHint')
            : published
              ? t('jobs.publishedFormHint')
              : t('jobs.companyFormHint')
        }
        dismissible={!save.isPending}
        footer={
          <>
            <Button variant="secondary" onClick={() => changeOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="job-form" loading={save.isPending}>
              {job ? t('common.saveChanges') : t('jobs.create')}
            </Button>
          </>
        }
      >
        <form
          id="job-form"
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit((values) =>
            save.mutate(
              { id: job?.id, input: fromJobForm(values) },
              {
                onSuccess: (saved) => {
                  changeOpen(false);
                  onSaved?.(saved);
                },
              },
            ),
          )}
        >
          <Field label={t('jobs.fields.title')} error={errors.title?.message}>
            <Input autoFocus {...register('title')} />
          </Field>
          <Field label={t('jobs.fields.companyName')} error={errors.companyName?.message}>
            {scope.kind === 'company' ? (
              <Select
                value={tenantId ?? ''}
                onChange={(event) => setPickedTenantId(event.target.value)}
                disabled={!!job || companies.length < 2}
              >
                {companies.map((company) => (
                  <option key={company.tenantId} value={company.tenantId}>
                    {companyLabel(company.tenantId, company.name)}
                  </option>
                ))}
              </Select>
            ) : (
              <Input {...register('companyName')} />
            )}
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('jobs.fields.description')}
            error={errors.description?.message}
          >
            <Textarea rows={7} {...register('description')} />
          </Field>
          <Controller
            control={control}
            name="requiredSkills"
            render={({ field }) => (
              <Field
                className="sm:col-span-2"
                label={t('jobs.fields.requiredSkills')}
                hint={t('common.tagHint')}
              >
                <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="preferredSkills"
            render={({ field }) => (
              <Field label={t('jobs.fields.preferredSkills')}>
                <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="languageRequirements"
            render={({ field }) => (
              <Field label={t('jobs.fields.languages')}>
                <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
              </Field>
            )}
          />
          <Field label={t('jobs.fields.minYears')} error={errors.minimumExperienceYears?.message}>
            <Input
              type="number"
              min={0}
              max={80}
              inputMode="numeric"
              {...register('minimumExperienceYears')}
            />
          </Field>
          <Field label={t('jobs.fields.maxYears')} error={errors.maximumExperienceYears?.message}>
            <Input
              type="number"
              min={0}
              max={80}
              inputMode="numeric"
              {...register('maximumExperienceYears')}
            />
          </Field>
          <Field label={t('jobs.fields.workMode')}>
            <Select {...register('workMode', { valueAsNumber: true })}>
              {enumValues(JobWorkMode).map((v) => (
                <option key={v} value={v}>
                  {t(`enums.JobWorkMode.${enumName(JobWorkMode, v)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('jobs.fields.employmentType')}>
            <Select {...register('employmentType', { valueAsNumber: true })}>
              {enumValues(EmploymentType).map((v) => (
                <option key={v} value={v}>
                  {t(`enums.EmploymentType.${enumName(EmploymentType, v)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('jobs.fields.location')} error={errors.location?.message}>
            <Input {...register('location')} />
          </Field>
          <Field label={t('jobs.fields.closingAt')} error={errors.closingAt?.message}>
            <Input type="date" {...register('closingAt')} />
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('jobs.fields.sourceUrl')}
            error={errors.sourceUrl?.message}
          >
            <Input type="url" placeholder="https://" {...register('sourceUrl')} />
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
