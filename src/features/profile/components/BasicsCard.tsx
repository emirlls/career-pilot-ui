import { zodResolver } from '@hookform/resolvers/zod';
import { UserRound } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { usePermissions } from '@/features/auth/queries';
import { IndividualProfilePermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { useUpdateProfileBasics } from '../queries';
import type { IndividualProfile } from '../types';

const optional = (value: string) => value.trim() || null;

export function BasicsCard({ profile }: { profile: IndividualProfile | null }) {
  const { t } = useTranslation();
  const save = useUpdateProfileBasics();
  const canEdit = usePermissions().has(IndividualProfilePermissions.Update);

  const schema = useMemo(() => {
    const max = (count: number) => t('validation.maxLength', { count });
    return z.object({
      firstName: z.string().trim().min(1, t('validation.required')).max(100, max(100)),
      lastName: z.string().trim().min(1, t('validation.required')).max(100, max(100)),
      headline: z.string().max(300, max(300)),
      location: z.string().max(120, max(120)),
      summary: z.string().max(2000, max(2000)),
      careerGoal: z.string().max(500, max(500)),
    });
  }, [t]);
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    reset({
      firstName: profile?.firstName ?? '',
      lastName: profile?.lastName ?? '',
      headline: profile?.headline ?? '',
      location: profile?.location ?? '',
      summary: profile?.summary ?? '',
      careerGoal: profile?.careerGoal ?? '',
    });
  }, [profile, reset]);

  return (
    <Card>
      <CardHeader
        icon={<UserRound />}
        title={t('profile.basics.title')}
        description={t('profile.basics.description')}
      />
      <CardContent>
        <form
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit((values) =>
            save.mutate({
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              headline: optional(values.headline),
              location: optional(values.location),
              summary: optional(values.summary),
              careerGoal: optional(values.careerGoal),
            }),
          )}
        >
          <fieldset disabled={!canEdit} className="contents">
            <Field label={t('profile.basics.firstName')} error={errors.firstName?.message}>
              <Input autoComplete="given-name" {...register('firstName')} />
            </Field>
            <Field label={t('profile.basics.lastName')} error={errors.lastName?.message}>
              <Input autoComplete="family-name" {...register('lastName')} />
            </Field>
            <Field
              className="sm:col-span-2"
              label={t('profile.basics.headline')}
              hint={t('profile.basics.headlineHint')}
              error={errors.headline?.message}
            >
              <Input {...register('headline')} />
            </Field>
            <Field label={t('profile.basics.location')} error={errors.location?.message}>
              <Input autoComplete="address-level2" {...register('location')} />
            </Field>
            <Field label={t('profile.basics.careerGoal')} error={errors.careerGoal?.message}>
              <Input {...register('careerGoal')} />
            </Field>
            <Field
              className="sm:col-span-2"
              label={t('profile.basics.summary')}
              error={errors.summary?.message}
            >
              <Textarea rows={5} {...register('summary')} />
            </Field>
          </fieldset>
          {canEdit && (
            <div className="flex justify-end sm:col-span-2">
              <Button type="submit" loading={save.isPending} disabled={!isDirty && !!profile}>
                {profile ? t('common.saveChanges') : t('profile.create')}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
