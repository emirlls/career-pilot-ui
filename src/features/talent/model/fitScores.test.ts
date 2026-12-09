import { describe, expect, it } from 'vitest';
import { PipelineStage } from '@/shared/domain/enums';
import type { CandidateFitScore, PipelineEntry } from '../types';
import { scoresByEntry, sortByFitScore } from './fitScores';

const entry = (id: string): PipelineEntry => ({
  id,
  candidateId: `c-${id}`,
  jobId: 'job',
  stage: PipelineStage.Sourced,
  history: [],
  creationTime: '2026-12-09T10:00:00Z',
  lastModificationTime: null,
});

const score = (pipelineEntryId: string, overallScore: number | null) =>
  ({ pipelineEntryId, overallScore }) as CandidateFitScore;

describe('sortByFitScore', () => {
  it('puts the highest scores first and unscored candidates last, keeping their order', () => {
    const scores = scoresByEntry([score('a', 40), score('b', 90), score('d', null)]);

    expect(
      sortByFitScore([entry('x'), entry('a'), entry('y'), entry('b'), entry('d')], scores).map((e) => e.id),
    ).toEqual(['b', 'a', 'x', 'y', 'd']);
  });

  it('leaves the order as it is without scores', () => {
    expect(sortByFitScore([entry('a'), entry('b')], scoresByEntry(undefined)).map((e) => e.id)).toEqual([
      'a',
      'b',
    ]);
  });
});
