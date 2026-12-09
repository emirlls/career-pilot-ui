import type { QueryKey } from '@tanstack/react-query';
import { interviewKeys } from '@/features/interviews/queries';
import { matchKeys } from '@/features/matches/queries';
import { resumeKeys } from '@/features/resumes/queries';
import { LiveEventKind } from '@/shared/domain/enums';

const workKeys: Record<LiveEventKind, QueryKey> = {
  [LiveEventKind.ResumeAnalysis]: resumeKeys.all(),
  [LiveEventKind.JobMatch]: matchKeys.all(),
  [LiveEventKind.RequirementExtraction]: ['ai-tasks'],
  [LiveEventKind.InterviewQuestions]: interviewKeys.all(),
  [LiveEventKind.InterviewFeedback]: interviewKeys.all(),
  [LiveEventKind.AssistantAnswer]: ['ai-tasks'],
  [LiveEventKind.CandidateResume]: ['talent'],
};

/** The queries a finished piece of work changes: its own screens, the notifications and the dashboard. */
export const invalidationKeys = (kind: LiveEventKind): QueryKey[] => [
  workKeys[kind],
  ['notifications'],
  ['dashboard'],
];
