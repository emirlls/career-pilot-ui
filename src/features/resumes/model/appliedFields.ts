import type { TFunction } from 'i18next';

/**
 * Names the profile sections an approved analysis filled in. The API sends the
 * IndividualProfileConstants.AppliedFields codes; a code without a name is shown as it came.
 */
export const describeAppliedFields = (fields: string[], t: TFunction): string =>
  fields.map((field) => t(`resumes.appliedFields.${field}`, { defaultValue: field })).join(', ') || '–';
