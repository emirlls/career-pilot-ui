import { InterviewFeedbackStatus, InterviewPracticeStatus } from '@/shared/domain/enums';
import type { InterviewPractice } from '../types';

/** A practice keeps working while its questions are prepared or any answer's feedback is pending. */
export const isPracticeBusy = (practice: InterviewPractice) =>
  practice.status === InterviewPracticeStatus.Preparing ||
  practice.questions.some((q) => q.feedbackStatus === InterviewFeedbackStatus.Pending);

export const answeredCount = (practice: InterviewPractice) =>
  practice.questions.filter((q) => q.answer).length;
