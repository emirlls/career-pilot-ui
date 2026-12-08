import type { EmploymentType, JobWorkMode } from '@/shared/domain/enums';

/** Dates are "YYYY-MM" (or "YYYY") texts, as in the resume analysis. */
export interface ProfileExperience {
  company: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
}

export interface ProfileEducation {
  institution: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface ProfileLanguage {
  name: string;
  level: string | null;
}

export interface ProfileCertification {
  name: string;
  issuer: string | null;
  issueDate: string | null;
}

export interface ProfileDetails {
  experiences: ProfileExperience[];
  education: ProfileEducation[];
  skills: string[];
  languages: ProfileLanguage[];
  certifications: ProfileCertification[];
  targetPositions: string[];
  preferredLocations: string[];
  workModes: JobWorkMode[];
  employmentTypes: EmploymentType[];
}

export interface ProfileBasics {
  firstName: string;
  lastName: string;
  headline: string | null;
  location: string | null;
  summary: string | null;
  careerGoal: string | null;
}

export interface IndividualProfile extends ProfileBasics, ProfileDetails {
  userId: string;
}
