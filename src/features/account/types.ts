import type { ConsentType } from '@/shared/domain/enums';

export interface Onboarding {
  privacyNoticeAccepted: boolean;
  aiProcessingAccepted: boolean;
  hasProfile: boolean;
  resumeCount: number;
  /** Open steps in order: PrivacyNotice, Profile, Resume. */
  pendingSteps: string[];
  isCompleted: boolean;
}

export interface Consent {
  type: ConsentType;
  currentVersion: string;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  withdrawnAt: string | null;
  isGranted: boolean;
}

export interface PersonalDataDeletion {
  resumeDocuments: number;
  jobMatches: number;
  profile: boolean;
  personalJobs: number;
  jobApplications: number;
  careerNotes: number;
  interviewPractices: number;
  aiTasks: number;
  consents: number;
  profilePhoto: boolean;
  notifications: number;
}
