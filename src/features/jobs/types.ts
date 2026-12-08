import type { EmploymentType, JobStatus, JobWorkMode } from '@/shared/domain/enums';

/** Personal saved jobs and company postings share one shape; `tenantId` is set on company postings. */
export interface Job {
  id: string;
  tenantId: string | null;
  title: string;
  companyName: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: number | null;
  maximumExperienceYears: number | null;
  location: string | null;
  workMode: JobWorkMode;
  employmentType: EmploymentType;
  publishedAt: string | null;
  closingAt: string | null;
  sourceUrl: string | null;
  status: JobStatus;
  creationTime: string;
}

export interface JobSaveInput {
  title: string;
  companyName: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: number | null;
  maximumExperienceYears: number | null;
  location: string | null;
  workMode: JobWorkMode;
  employmentType: EmploymentType;
  closingAt: string | null;
  sourceUrl: string | null;
}

/** Which list a job belongs to: the user's own saved jobs or the selected company's postings. */
export type JobScope = { kind: 'personal' } | { kind: 'company'; tenantId: string };
