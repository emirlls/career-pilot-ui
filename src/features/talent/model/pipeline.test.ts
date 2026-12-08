import { describe, expect, it } from 'vitest';
import { PipelineStage } from '@/shared/domain/enums';
import type { PipelineEntry } from '../types';
import { groupByPipelineStage, isExitStage } from './pipeline';

const entry = (id: string, stage: PipelineStage): PipelineEntry => ({
  id,
  candidateId: 'c',
  jobId: 'j',
  stage,
  history: [],
  creationTime: '2026-01-01T00:00:00Z',
  lastModificationTime: null,
});

describe('groupByPipelineStage', () => {
  it('keeps every stage, empty ones included', () => {
    const groups = groupByPipelineStage([
      entry('a', PipelineStage.Interview),
      entry('b', PipelineStage.Interview),
    ]);
    expect(groups.size).toBe(8);
    expect(groups.get(PipelineStage.Interview)?.map((e) => e.id)).toEqual(['a', 'b']);
    expect(groups.get(PipelineStage.Sourced)).toEqual([]);
  });
});

describe('isExitStage', () => {
  it('marks rejected and withdrawn as exits', () => {
    expect(isExitStage(PipelineStage.Rejected)).toBe(true);
    expect(isExitStage(PipelineStage.Withdrawn)).toBe(true);
    expect(isExitStage(PipelineStage.Hired)).toBe(false);
  });
});
