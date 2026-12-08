import type { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import type { IndividualProfile, ProfileDetails } from '../types';

/** Form shape of the profile details: text inputs hold '' where the API holds null. */
export interface DetailsFormValues {
  experiences: {
    company: string;
    title: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
    description: string;
  }[];
  education: { institution: string; degree: string; field: string; startDate: string; endDate: string }[];
  languages: { name: string; level: string }[];
  certifications: { name: string; issuer: string; issueDate: string }[];
  skills: string[];
  targetPositions: string[];
  preferredLocations: string[];
  workModes: JobWorkMode[];
  employmentTypes: EmploymentType[];
}

const text = (value: string | null | undefined) => value ?? '';
const nullable = (value: string) => value.trim() || null;

export const toDetailsForm = (profile: IndividualProfile | null): DetailsFormValues => ({
  experiences: (profile?.experiences ?? []).map((e) => ({
    company: e.company,
    title: e.title,
    startDate: text(e.startDate),
    endDate: text(e.endDate),
    isCurrent: e.isCurrent,
    description: text(e.description),
  })),
  education: (profile?.education ?? []).map((e) => ({
    institution: e.institution,
    degree: text(e.degree),
    field: text(e.field),
    startDate: text(e.startDate),
    endDate: text(e.endDate),
  })),
  languages: (profile?.languages ?? []).map((l) => ({ name: l.name, level: text(l.level) })),
  certifications: (profile?.certifications ?? []).map((c) => ({
    name: c.name,
    issuer: text(c.issuer),
    issueDate: text(c.issueDate),
  })),
  skills: profile?.skills ?? [],
  targetPositions: profile?.targetPositions ?? [],
  preferredLocations: profile?.preferredLocations ?? [],
  workModes: profile?.workModes ?? [],
  employmentTypes: profile?.employmentTypes ?? [],
});

/** Rows left completely empty are dropped instead of failing validation on the server. */
export const fromDetailsForm = (values: DetailsFormValues): ProfileDetails => ({
  experiences: values.experiences
    .filter((e) => e.company.trim() || e.title.trim())
    .map((e) => ({
      company: e.company.trim(),
      title: e.title.trim(),
      startDate: nullable(e.startDate),
      endDate: e.isCurrent ? null : nullable(e.endDate),
      isCurrent: e.isCurrent,
      description: nullable(e.description),
    })),
  education: values.education
    .filter((e) => e.institution.trim())
    .map((e) => ({
      institution: e.institution.trim(),
      degree: nullable(e.degree),
      field: nullable(e.field),
      startDate: nullable(e.startDate),
      endDate: nullable(e.endDate),
    })),
  languages: values.languages
    .filter((l) => l.name.trim())
    .map((l) => ({ name: l.name.trim(), level: nullable(l.level) })),
  certifications: values.certifications
    .filter((c) => c.name.trim())
    .map((c) => ({ name: c.name.trim(), issuer: nullable(c.issuer), issueDate: nullable(c.issueDate) })),
  skills: values.skills,
  targetPositions: values.targetPositions,
  preferredLocations: values.preferredLocations,
  workModes: values.workModes,
  employmentTypes: values.employmentTypes,
});
