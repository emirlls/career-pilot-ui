import { ListChecks } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import { IndividualProfilePermissions } from '@/shared/domain/permissions';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { TagInput } from '@/shared/ui/TagInput';
import { fromDetailsForm, toDetailsForm, type DetailsFormValues } from '../model/detailsForm';
import { useUpdateProfileDetails } from '../queries';
import type { IndividualProfile } from '../types';
import { RepeatableSection } from './RepeatableSection';

/** Experience, education, skills, languages, certifications and job preferences, saved together. */
export function DetailsCard({ profile }: { profile: IndividualProfile }) {
  const { t } = useTranslation();
  const save = useUpdateProfileDetails();
  const canEdit = usePermissions().has(IndividualProfilePermissions.Update);

  const { register, control, handleSubmit, reset, formState } = useForm<DetailsFormValues>({
    defaultValues: toDetailsForm(profile),
  });
  const currentFlags = useWatch({ control, name: 'experiences' });
  useEffect(() => {
    reset(toDetailsForm(profile));
  }, [profile, reset]);

  const experiences = useFieldArray({ control, name: 'experiences' });
  const education = useFieldArray({ control, name: 'education' });
  const languages = useFieldArray({ control, name: 'languages' });
  const certifications = useFieldArray({ control, name: 'certifications' });
  const removeLabel = (tag: string) => t('common.removeItem', { item: tag });

  return (
    <Card>
      <CardHeader
        icon={<ListChecks />}
        title={t('profile.details.title')}
        description={t('profile.details.description')}
      />
      <CardContent>
        <form
          noValidate
          className="space-y-8"
          onSubmit={handleSubmit((values) => save.mutate(fromDetailsForm(values)))}
        >
          <fieldset disabled={!canEdit} className="space-y-8">
            <RepeatableSection
              title={t('profile.details.experiences')}
              addLabel={t('profile.details.addExperience')}
              emptyText={t('profile.details.noExperiences')}
              rowKeys={experiences.fields.map((f) => f.id)}
              max={50}
              disabled={!canEdit}
              onAdd={() =>
                experiences.append({
                  company: '',
                  title: '',
                  startDate: '',
                  endDate: '',
                  isCurrent: false,
                  description: '',
                })
              }
              onRemove={experiences.remove}
              renderRow={(i) => (
                <div className="grid gap-3 pr-8 sm:grid-cols-2">
                  <Field label={t('profile.details.title_')}>
                    <Input {...register(`experiences.${i}.title`)} />
                  </Field>
                  <Field label={t('profile.details.company')}>
                    <Input {...register(`experiences.${i}.company`)} />
                  </Field>
                  <Field label={t('profile.details.startDate')}>
                    <Input type="month" {...register(`experiences.${i}.startDate`)} />
                  </Field>
                  <Field label={t('profile.details.endDate')}>
                    <Input
                      type="month"
                      disabled={currentFlags?.[i]?.isCurrent}
                      {...register(`experiences.${i}.endDate`)}
                    />
                  </Field>
                  <Controller
                    control={control}
                    name={`experiences.${i}.isCurrent`}
                    render={({ field }) => (
                      <Checkbox
                        className="sm:col-span-2"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        label={t('profile.details.isCurrent')}
                        disabled={!canEdit}
                      />
                    )}
                  />
                  <Field className="sm:col-span-2" label={t('profile.details.descriptionField')}>
                    <Textarea rows={3} {...register(`experiences.${i}.description`)} />
                  </Field>
                </div>
              )}
            />

            <RepeatableSection
              title={t('profile.details.education')}
              addLabel={t('profile.details.addEducation')}
              emptyText={t('profile.details.noEducation')}
              rowKeys={education.fields.map((f) => f.id)}
              max={20}
              disabled={!canEdit}
              onAdd={() =>
                education.append({ institution: '', degree: '', field: '', startDate: '', endDate: '' })
              }
              onRemove={education.remove}
              renderRow={(i) => (
                <div className="grid gap-3 pr-8 sm:grid-cols-2">
                  <Field className="sm:col-span-2" label={t('profile.details.institution')}>
                    <Input {...register(`education.${i}.institution`)} />
                  </Field>
                  <Field label={t('profile.details.degree')}>
                    <Input {...register(`education.${i}.degree`)} />
                  </Field>
                  <Field label={t('profile.details.field')}>
                    <Input {...register(`education.${i}.field`)} />
                  </Field>
                  <Field label={t('profile.details.startDate')}>
                    <Input type="month" {...register(`education.${i}.startDate`)} />
                  </Field>
                  <Field label={t('profile.details.endDate')}>
                    <Input type="month" {...register(`education.${i}.endDate`)} />
                  </Field>
                </div>
              )}
            />

            <section className="space-y-3">
              <h3 className="font-display text-lg font-semibold">{t('profile.details.skills')}</h3>
              <Controller
                control={control}
                name="skills"
                render={({ field }) => (
                  <Field hint={t('common.tagHint')}>
                    <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
                  </Field>
                )}
              />
            </section>

            <div className="grid gap-8 lg:grid-cols-2">
              <RepeatableSection
                title={t('profile.details.languages')}
                addLabel={t('profile.details.addLanguage')}
                emptyText={t('profile.details.noLanguages')}
                rowKeys={languages.fields.map((f) => f.id)}
                max={20}
                disabled={!canEdit}
                onAdd={() => languages.append({ name: '', level: '' })}
                onRemove={languages.remove}
                renderRow={(i) => (
                  <div className="grid grid-cols-2 gap-3 pr-8">
                    <Field label={t('profile.details.language')}>
                      <Input {...register(`languages.${i}.name`)} />
                    </Field>
                    <Field label={t('profile.details.level')}>
                      <Input placeholder="B2" {...register(`languages.${i}.level`)} />
                    </Field>
                  </div>
                )}
              />
              <RepeatableSection
                title={t('profile.details.certifications')}
                addLabel={t('profile.details.addCertification')}
                emptyText={t('profile.details.noCertifications')}
                rowKeys={certifications.fields.map((f) => f.id)}
                max={50}
                disabled={!canEdit}
                onAdd={() => certifications.append({ name: '', issuer: '', issueDate: '' })}
                onRemove={certifications.remove}
                renderRow={(i) => (
                  <div className="grid gap-3 pr-8 sm:grid-cols-2">
                    <Field className="sm:col-span-2" label={t('profile.details.certificationName')}>
                      <Input {...register(`certifications.${i}.name`)} />
                    </Field>
                    <Field label={t('profile.details.issuer')}>
                      <Input {...register(`certifications.${i}.issuer`)} />
                    </Field>
                    <Field label={t('profile.details.issueDate')}>
                      <Input type="month" {...register(`certifications.${i}.issueDate`)} />
                    </Field>
                  </div>
                )}
              />
            </div>

            <section className="space-y-4">
              <div>
                <h3 className="font-display text-lg font-semibold">{t('profile.details.preferences')}</h3>
                <p className="text-sm text-muted">{t('profile.details.preferencesHint')}</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Controller
                  control={control}
                  name="targetPositions"
                  render={({ field }) => (
                    <Field label={t('profile.details.targetPositions')}>
                      <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="preferredLocations"
                  render={({ field }) => (
                    <Field label={t('profile.details.preferredLocations')}>
                      <TagInput value={field.value} onChange={field.onChange} removeLabel={removeLabel} />
                    </Field>
                  )}
                />
              </div>
              <Controller
                control={control}
                name="workModes"
                render={({ field }) => (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">{t('profile.details.workModes')}</p>
                    <ChoiceChips
                      ariaLabel={t('profile.details.workModes')}
                      value={field.value}
                      onChange={field.onChange}
                      options={enumValues(JobWorkMode).map((v) => ({
                        value: v,
                        label: t(`enums.JobWorkMode.${enumName(JobWorkMode, v)}`),
                      }))}
                    />
                  </div>
                )}
              />
              <Controller
                control={control}
                name="employmentTypes"
                render={({ field }) => (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">{t('profile.details.employmentTypes')}</p>
                    <ChoiceChips
                      ariaLabel={t('profile.details.employmentTypes')}
                      value={field.value}
                      onChange={field.onChange}
                      options={enumValues(EmploymentType).map((v) => ({
                        value: v,
                        label: t(`enums.EmploymentType.${enumName(EmploymentType, v)}`),
                      }))}
                    />
                  </div>
                )}
              />
            </section>
          </fieldset>

          {canEdit && (
            <div className="sticky bottom-24 z-10 flex justify-end lg:bottom-4">
              <Button
                type="submit"
                size="lg"
                className="shadow-pop"
                loading={save.isPending}
                disabled={!formState.isDirty}
              >
                {t('common.saveChanges')}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
