import type { ResumeDocument } from '@/features/resumes/types';

/** The resume offered first when applying: the default one, otherwise the newest upload. */
export const preferredResumeId = (resumes: ResumeDocument[]): string =>
  resumes.find((r) => r.isDefault)?.id ??
  [...resumes].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))[0]?.id ??
  '';
