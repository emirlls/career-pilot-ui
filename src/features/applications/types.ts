import type { ApplicationStage } from '@/shared/domain/enums';

export interface ApplicationStageHistory {
  stage: ApplicationStage;
  changedAt: string;
  note: string | null;
}

export interface JobApplication {
  id: string;
  jobId: string | null;
  position: string;
  companyName: string;
  source: string | null;
  jobUrl: string | null;
  notes: string | null;
  appliedAt: string | null;
  followUpAt: string | null;
  stage: ApplicationStage;
  stageHistory: ApplicationStageHistory[];
  creationTime: string;
}

export interface JobApplicationSaveInput {
  jobId: string | null;
  position: string;
  companyName: string;
  source: string | null;
  jobUrl: string | null;
  notes: string | null;
  appliedAt: string | null;
  followUpAt: string | null;
}

/** `shareResume` is the user's agreement that a copy of the resume goes to the company and stays there. */
export interface JobApplyInput {
  resumeDocumentId: string;
  shareResume: boolean;
}
