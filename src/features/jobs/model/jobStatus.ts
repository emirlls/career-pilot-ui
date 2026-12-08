import { JobStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

export const jobStatusTone: Record<JobStatus, BadgeTone> = {
  [JobStatus.Saved]: 'neutral',
  [JobStatus.Draft]: 'warning',
  [JobStatus.Published]: 'success',
  [JobStatus.Closed]: 'outline',
};

/** A job can be matched or searched for only when it names at least one requirement. */
export const hasRequirements = (job: {
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: number | null;
}) =>
  job.requiredSkills.length > 0 ||
  job.preferredSkills.length > 0 ||
  job.languageRequirements.length > 0 ||
  job.minimumExperienceYears != null;
