import { describe, expect, it } from 'vitest';
import { interviewKeys } from '@/features/interviews/queries';
import { resumeKeys } from '@/features/resumes/queries';
import { LiveEventKind } from '@/shared/domain/enums';
import { invalidationKeys, isAnnounced } from './invalidation';

const event = (inProgress: boolean) => ({
  kind: LiveEventKind.ResumeAnalysis,
  subjectId: '1',
  subject: 'cv.pdf',
  succeeded: true,
  failureCode: null,
  tenantId: null,
  inProgress,
});

describe('invalidationKeys', () => {
  it('reloads the finished work, the notifications and the dashboard', () => {
    expect(invalidationKeys(event(false))).toEqual([resumeKeys.all(), ['notifications'], ['dashboard']]);
    expect(invalidationKeys({ ...event(false), kind: LiveEventKind.InterviewFeedback })[0]).toEqual(
      interviewKeys.all(),
    );
    expect(invalidationKeys({ ...event(false), kind: LiveEventKind.CandidateResume })[0]).toEqual(['talent']);
  });

  it('reloads only the screens of work that saved a first part and goes on', () => {
    expect(invalidationKeys(event(true))).toEqual([resumeKeys.all()]);
  });
});

describe('isAnnounced', () => {
  it('tells the user about finished work only', () => {
    expect(isAnnounced(event(false))).toBe(true);
    expect(isAnnounced(event(true))).toBe(false);
  });
});
