import type { Onboarding } from '@/features/account/types';
import type { ApplicationStage, JobMatchStatus, ResumeParseStatus } from '@/shared/domain/enums';

export interface DashboardStageCount {
  stage: ApplicationStage;
  count: number;
}

export interface DashboardFollowUp {
  jobApplicationId: string;
  position: string;
  companyName: string;
  stage: ApplicationStage;
  followUpAt: string;
  isOverdue: boolean;
}

export interface DashboardStageChange {
  jobApplicationId: string;
  position: string;
  companyName: string;
  stage: ApplicationStage;
  changedAt: string;
}

export interface DashboardMatch {
  jobMatchId: string;
  jobId: string;
  jobTitle: string | null;
  status: JobMatchStatus;
  overallScore: number | null;
  creationTime: string;
}

export interface IndividualDashboard {
  onboarding: Onboarding;
  resumes: {
    count: number;
    defaultResumeDocumentId: string | null;
    defaultFileName: string | null;
    defaultParseStatus: ResumeParseStatus | null;
    defaultHasApprovedParse: boolean;
  };
  applications: {
    total: number;
    active: number;
    byStage: DashboardStageCount[];
    upcomingFollowUps: DashboardFollowUp[];
    recentStageChanges: DashboardStageChange[];
  };
  personalJobCount: number;
  careerNoteCount: number;
  interviews: { practiceCount: number; answeredQuestionCount: number; questionCount: number };
  recentMatches: DashboardMatch[];
  pendingAiTaskCount: number;
}
