import { paths } from '@/shared/config/paths';
import { LiveEventKind } from '@/shared/domain/enums';

export interface NotificationSubject {
  kind: LiveEventKind;
  subjectId: string;
  tenantId: string | null;
}

/** Where a finished piece of work is shown, and the company to select first (null: the personal workspace). */
export const notificationTarget = ({ kind, subjectId, tenantId }: NotificationSubject) => {
  const pathOf: Record<LiveEventKind, string | null> = {
    [LiveEventKind.ResumeAnalysis]: paths.resume(subjectId),
    [LiveEventKind.JobMatch]: paths.match(subjectId),
    [LiveEventKind.RequirementExtraction]: tenantId ? paths.companyJob(subjectId) : paths.job(subjectId),
    [LiveEventKind.InterviewQuestions]: paths.interview(subjectId),
    [LiveEventKind.InterviewFeedback]: paths.interview(subjectId),
    [LiveEventKind.AssistantAnswer]: null,
    [LiveEventKind.CandidateResume]: paths.candidate(subjectId),
  };
  return { path: pathOf[kind], tenantId };
};
