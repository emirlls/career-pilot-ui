import { describe, expect, it } from 'vitest';
import { ApplicationStage } from '@/shared/domain/enums';
import type { JobApplication } from '../types';
import { enumValues } from '@/shared/lib/enums';
import { groupByStage, isClosedStage, stageMarker } from './board';

const app = (id: string, stage: ApplicationStage, creationTime: string): JobApplication => ({
  id,
  jobId: null,
  position: id,
  companyName: 'Acme',
  source: null,
  jobUrl: null,
  notes: null,
  appliedAt: null,
  followUpAt: null,
  stage,
  stageHistory: [],
  creationTime,
});

describe('application board', () => {
  it('groups by stage in order, newest first', () => {
    const columns = groupByStage([
      app('a', ApplicationStage.Applied, '2026-01-01T00:00:00Z'),
      app('b', ApplicationStage.Applied, '2026-02-01T00:00:00Z'),
      app('c', ApplicationStage.Offer, '2026-01-05T00:00:00Z'),
    ]);
    expect(columns.map((c) => c.stage)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(columns[1]!.items.map((i) => i.id)).toEqual(['b', 'a']);
    expect(columns[4]!.items.map((i) => i.id)).toEqual(['c']);
  });

  it('treats rejected and withdrawn as closed', () => {
    expect(isClosedStage(ApplicationStage.Rejected)).toBe(true);
    expect(isClosedStage(ApplicationStage.Interview)).toBe(false);
  });
});

describe('stageMarker', () => {
  it('gives every stage a marker colour', () => {
    for (const stage of enumValues(ApplicationStage)) expect(stageMarker[stage]).toMatch(/^bg-/);
  });
});
