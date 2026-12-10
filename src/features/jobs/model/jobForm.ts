import { format } from 'date-fns';
import type { JobRequirements } from '@/features/aiTasks/types';
import { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import type { Job, JobSaveInput } from '../types';

export interface JobFormValues {
  title: string;
  companyName: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: string;
  maximumExperienceYears: string;
  location: string;
  workMode: JobWorkMode;
  employmentType: EmploymentType;
  /** yyyy-MM-dd from <input type="date">. */
  closingAt: string;
  sourceUrl: string;
}

const number = (value: number | null | undefined) => (value == null ? '' : String(value));
const toNumber = (value: string) => (value.trim() === '' ? null : Number(value));

export const emptyJobForm = (): JobFormValues => ({
  title: '',
  companyName: '',
  description: '',
  requiredSkills: [],
  preferredSkills: [],
  languageRequirements: [],
  minimumExperienceYears: '',
  maximumExperienceYears: '',
  location: '',
  workMode: JobWorkMode.OnSite,
  employmentType: EmploymentType.FullTime,
  closingAt: '',
  sourceUrl: '',
});

export const toJobForm = (job: Job): JobFormValues => ({
  title: job.title,
  companyName: job.companyName,
  description: job.description,
  requiredSkills: job.requiredSkills,
  preferredSkills: job.preferredSkills,
  languageRequirements: job.languageRequirements,
  minimumExperienceYears: number(job.minimumExperienceYears),
  maximumExperienceYears: number(job.maximumExperienceYears),
  location: job.location ?? '',
  workMode: job.workMode,
  employmentType: job.employmentType,
  closingAt: job.closingAt ? job.closingAt.slice(0, 10) : '',
  sourceUrl: job.sourceUrl ?? '',
});

export const fromJobForm = (values: JobFormValues): JobSaveInput => ({
  title: values.title.trim(),
  companyName: values.companyName.trim(),
  description: values.description.trim(),
  requiredSkills: values.requiredSkills,
  preferredSkills: values.preferredSkills,
  languageRequirements: values.languageRequirements,
  minimumExperienceYears: toNumber(values.minimumExperienceYears),
  maximumExperienceYears: toNumber(values.maximumExperienceYears),
  location: values.location.trim() || null,
  workMode: values.workMode,
  employmentType: values.employmentType,
  closingAt: values.closingAt ? new Date(`${values.closingAt}T23:59:59`).toISOString() : null,
  sourceUrl: values.sourceUrl.trim() || null,
});

/**
 * Whether a published job may close on the given day (yyyy-MM-dd from the form): the job takes applications until the
 * end of its closing day, so the day may be today or later, or left empty, but not one that has passed.
 */
export const isOpenOn = (closingAt: string, today: Date) =>
  closingAt === '' || closingAt >= format(today, 'yyyy-MM-dd');

/**
 * Applies an AI requirements draft to the form: lists and empty fields take the draft's values, while fields the
 * draft leaves empty keep what the job already had.
 */
export const applyRequirements = (values: JobFormValues, draft: JobRequirements): JobFormValues => ({
  ...values,
  requiredSkills: draft.requiredSkills.length ? draft.requiredSkills : values.requiredSkills,
  preferredSkills: draft.preferredSkills.length ? draft.preferredSkills : values.preferredSkills,
  languageRequirements: draft.languageRequirements.length
    ? draft.languageRequirements
    : values.languageRequirements,
  minimumExperienceYears:
    draft.minimumExperienceYears != null
      ? String(draft.minimumExperienceYears)
      : values.minimumExperienceYears,
  maximumExperienceYears:
    draft.maximumExperienceYears != null
      ? String(draft.maximumExperienceYears)
      : values.maximumExperienceYears,
  workMode: draft.workMode ?? values.workMode,
  employmentType: draft.employmentType ?? values.employmentType,
  location: draft.location ?? values.location,
});
