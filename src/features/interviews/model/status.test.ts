import { describe, expect, it } from 'vitest';
import { InterviewFeedbackStatus, InterviewLanguage, InterviewPracticeStatus } from '@/shared/domain/enums';
import type { InterviewPractice, InterviewQuestion } from '../types';
import { answeredCount, isPracticeBusy } from './status';

const question = (
  feedbackStatus: InterviewFeedbackStatus,
  answer: string | null = null,
): InterviewQuestion => ({
  id: crypto.randomUUID(),
  order: 1,
  text: 'q',
  category: 0,
  answer,
  answeredAt: null,
  feedbackStatus,
  feedback: null,
  feedbackFailureCode: null,
});

const practice = (status: InterviewPracticeStatus, questions: InterviewQuestion[]): InterviewPractice => ({
  id: 'p',
  jobId: null,
  targetRole: 'Dev',
  language: InterviewLanguage.Turkish,
  status,
  failureCode: null,
  questions,
  creationTime: '2026-01-01T00:00:00Z',
});

describe('interview practice status', () => {
  it('is busy while preparing or while feedback is pending', () => {
    expect(isPracticeBusy(practice(InterviewPracticeStatus.Preparing, []))).toBe(true);
    expect(
      isPracticeBusy(
        practice(InterviewPracticeStatus.Ready, [question(InterviewFeedbackStatus.Pending, 'a')]),
      ),
    ).toBe(true);
    expect(
      isPracticeBusy(
        practice(InterviewPracticeStatus.Ready, [question(InterviewFeedbackStatus.Completed, 'a')]),
      ),
    ).toBe(false);
  });

  it('counts answered questions', () => {
    const p = practice(InterviewPracticeStatus.Ready, [
      question(InterviewFeedbackStatus.Completed, 'a'),
      question(InterviewFeedbackStatus.NotRequested),
    ]);
    expect(answeredCount(p)).toBe(1);
  });
});
