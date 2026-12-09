import { describe, expect, it } from 'vitest';
import { interviewKeys } from '@/features/interviews/queries';
import { resumeKeys } from '@/features/resumes/queries';
import { LiveEventKind } from '@/shared/domain/enums';
import { invalidationKeys } from './invalidation';

describe('invalidationKeys', () => {
  it('reloads the finished work, the notifications and the dashboard', () => {
    expect(invalidationKeys(LiveEventKind.ResumeAnalysis)).toEqual([
      resumeKeys.all(),
      ['notifications'],
      ['dashboard'],
    ]);
    expect(invalidationKeys(LiveEventKind.InterviewFeedback)[0]).toEqual(interviewKeys.all());
    expect(invalidationKeys(LiveEventKind.CandidateResume)[0]).toEqual(['talent']);
  });
});
