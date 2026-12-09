import { describe, expect, it } from 'vitest';
import { paths } from '@/shared/config/paths';
import { LiveEventKind } from '@/shared/domain/enums';
import { notificationTarget } from './notificationTarget';

const id = 'subject-1';
const target = (kind: LiveEventKind, tenantId: string | null = null) =>
  notificationTarget({ kind, subjectId: id, tenantId });

describe('notificationTarget', () => {
  it('opens the page that shows each kind of result', () => {
    expect(target(LiveEventKind.ResumeAnalysis).path).toBe(paths.resume(id));
    expect(target(LiveEventKind.JobMatch).path).toBe(paths.match(id));
    expect(target(LiveEventKind.RequirementExtraction).path).toBe(paths.job(id));
    expect(target(LiveEventKind.InterviewQuestions).path).toBe(paths.interview(id));
    expect(target(LiveEventKind.InterviewFeedback).path).toBe(paths.interview(id));
  });

  it('targetOf company items carry their tenant', () => {
    expect(target(LiveEventKind.CandidateResume, 'c1')).toEqual({
      path: paths.candidate(id),
      tenantId: 'c1',
    });
    expect(target(LiveEventKind.RequirementExtraction, 'c1')).toEqual({
      path: paths.companyJob(id),
      tenantId: 'c1',
    });
  });

  it('has no page for assistant answers', () => {
    expect(target(LiveEventKind.AssistantAnswer).path).toBeNull();
  });
});
