import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { CandidateSource } from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { TagInput } from '@/shared/ui/TagInput';
import {
  emptyCandidateForm,
  fromCandidateForm,
  toCandidateForm,
  type CandidateFormValues,
} from '../model/candidateForm';
import { TALENT_LIMITS as L } from '../model/limits';
import { useSaveCandidate } from '../queries';
import type { Candidate } from '../types';

export function CandidateFormDialog({
  candidate,
  open,
  onOpenChange,
  onSaved,
}: {
  candidate?: Candidate;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: (candidate: Candidate) => void;
}) {
  const { t } = useTranslation();
  const save = useSaveCandidate();

  const schema = useMemo(() => {
    const max = (count: number) => t('validation.maxLength', { count });
    return z.object({
      fullName: z.string().trim().min(1, t('validation.required')).max(L.fullName, max(L.fullName)),
      email: z.union([z.literal(''), z.email(t('validation.email')).max(L.email, max(L.email))]),
      phone: z.string().max(L.phone, max(L.phone)),
      location: z.string().max(L.location, max(L.location)),
      headline: z.string().max(L.headline, max(L.headline)),
      source: z.custom<CandidateSource>((v) => typeof v === 'number'),
      sourceDetail: z.string().max(L.sourceDetail, max(L.sourceDetail)),
      tags: z
        .array(z.string())
        .max(L.maxTags, t('talent.candidates.tooManyTags', { count: L.maxTags }))
        .refine((tags) => tags.every((tag) => tag.length <= L.tag), max(L.tag)),
    });
  }, [t]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CandidateFormValues>({ resolver: zodResolver(schema), defaultValues: emptyCandidateForm() });

  useEffect(() => {
    if (open) reset(candidate ? toCandidateForm(candidate) : emptyCandidateForm());
  }, [open, candidate, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={candidate ? t('talent.candidates.editTitle') : t('talent.candidates.createTitle')}
        description={t('talent.candidates.dialogHint')}
        dismissible={!save.isPending}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" form="candidate-form" loading={save.isPending}>
              {candidate ? t('common.saveChanges') : t('talent.candidates.create')}
            </Button>
          </>
        }
      >
        <form
          id="candidate-form"
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit((values) =>
            save.mutate(
              { id: candidate?.id, input: fromCandidateForm(values) },
              {
                onSuccess: (saved) => {
                  onOpenChange(false);
                  onSaved?.(saved);
                },
              },
            ),
          )}
        >
          <Field
            className="sm:col-span-2"
            label={t('talent.fields.fullName')}
            error={errors.fullName?.message}
          >
            <Input autoFocus autoComplete="off" {...register('fullName')} />
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('talent.fields.headline')}
            error={errors.headline?.message}
          >
            <Input placeholder={t('talent.fields.headlinePlaceholder')} {...register('headline')} />
          </Field>
          <Field label={t('talent.fields.email')} error={errors.email?.message}>
            <Input type="email" autoComplete="off" {...register('email')} />
          </Field>
          <Field label={t('talent.fields.phone')} error={errors.phone?.message}>
            <Input type="tel" autoComplete="off" {...register('phone')} />
          </Field>
          <Field label={t('talent.fields.location')} error={errors.location?.message}>
            <Input {...register('location')} />
          </Field>
          <Field label={t('talent.fields.source')}>
            <Select {...register('source', { valueAsNumber: true })}>
              {enumValues(CandidateSource).map((value) => (
                <option key={value} value={value}>
                  {t(`enums.CandidateSource.${enumName(CandidateSource, value)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            className="sm:col-span-2"
            label={t('talent.fields.sourceDetail')}
            error={errors.sourceDetail?.message}
          >
            <Input placeholder={t('talent.fields.sourceDetailPlaceholder')} {...register('sourceDetail')} />
          </Field>
          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <Field
                className="sm:col-span-2"
                label={t('talent.fields.tags')}
                hint={t('common.tagHint')}
                error={errors.tags?.message}
              >
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  removeLabel={(tag) => t('common.removeItem', { item: tag })}
                />
              </Field>
            )}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
