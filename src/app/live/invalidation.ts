import type { QueryKey } from '@tanstack/react-query';
import { interviewKeys } from '@/features/interviews/queries';
import { matchKeys } from '@/features/matches/queries';
import { resumeKeys } from '@/features/resumes/queries';
import { LiveEventKind } from '@/shared/domain/enums';

/**
 * Background AI work of the user finished, or saved a first part of its result and goes on (as `LiveEventDto` on
 * the server).
 */
export interface LiveEvent {
  kind: LiveEventKind;
  subjectId: string;
  subject: string | null;
  succeeded: boolean;
  failureCode: string | null;
  tenantId: string | null;
  inProgress: boolean;
}

const workKeys: Record<LiveEventKind, QueryKey> = {
  [LiveEventKind.ResumeAnalysis]: resumeKeys.all(),
  [LiveEventKind.JobMatch]: matchKeys.all(),
  [LiveEventKind.RequirementExtraction]: ['ai-tasks'],
  [LiveEventKind.InterviewQuestions]: interviewKeys.all(),
  [LiveEventKind.InterviewFeedback]: interviewKeys.all(),
  [LiveEventKind.AssistantAnswer]: ['ai-tasks'],
  [LiveEventKind.CandidateResume]: ['talent'],
};

/**
 * The queries an event changes: the screens of its work and, once the work finished, the notifications and the
 * dashboard too.
 */
export const invalidationKeys = (event: Pick<LiveEvent, 'kind' | 'inProgress'>): QueryKey[] =>
  event.inProgress ? [workKeys[event.kind]] : [workKeys[event.kind], ['notifications'], ['dashboard']];

/** Only finished work is told to the user; a first part shows up quietly on its page. */
export const isAnnounced = (event: Pick<LiveEvent, 'inProgress'>): boolean => !event.inProgress;
