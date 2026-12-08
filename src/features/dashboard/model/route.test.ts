import { describe, expect, it } from 'vitest';
import { ApplicationStage } from '@/shared/domain/enums';
import { countFor, furthestStage } from './route';

describe('application route', () => {
  const counts = [
    { stage: ApplicationStage.Applied, count: 4 },
    { stage: ApplicationStage.Interview, count: 1 },
    { stage: ApplicationStage.Rejected, count: 2 },
  ];

  it('counts a stage, zero when absent', () => {
    expect(countFor(counts, ApplicationStage.Applied)).toBe(4);
    expect(countFor(counts, ApplicationStage.Offer)).toBe(0);
  });

  it('finds the furthest stage on the route, ignoring exits', () => {
    expect(furthestStage(counts)).toBe(ApplicationStage.Interview);
    expect(furthestStage([{ stage: ApplicationStage.Rejected, count: 3 }])).toBeNull();
  });
});
