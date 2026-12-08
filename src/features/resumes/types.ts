import type { ResumeParseStatus } from '@/shared/domain/enums';
import type { ParsedResume } from '@/shared/domain/resume';

export interface ResumeDocument {
  id: string;
  fileName: string;
  contentType: string;
  sizeInBytes: number;
  sha256: string;
  currentParseVersion: number;
  isDefault: boolean;
  uploadedAt: string;
}

export interface ResumeParseSummary {
  id: string;
  resumeDocumentId: string;
  version: number;
  status: ResumeParseStatus;
  failureCode: string | null;
  attemptCount: number;
  creationTime: string;
  completedAt: string | null;
}

export interface ResumeParse extends ResumeParseSummary {
  extractedText: string | null;
  result: ParsedResume | null;
  modelName: string | null;
  promptVersion: string | null;
  profileAppliedAt: string | null;
  profileAppliedFields: string[];
}

export interface ResumeParseApproveInput {
  applyExperiences: boolean;
  applyEducation: boolean;
  applyLanguages: boolean;
  applyCertifications: boolean;
  /** null applies every skill. */
  skillNames: string[] | null;
}
