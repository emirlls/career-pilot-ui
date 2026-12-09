import { describe, expect, it } from 'vitest';
import { JobMatchStatus } from '@/shared/domain/enums';
import { isMatchQueued } from './queries';

describe('isMatchQueued', () => {
  it('is true only while the match waits for its turn', () => {
    expect(isMatchQueued(JobMatchStatus.Pending)).toBe(true);
    expect(isMatchQueued(JobMatchStatus.Processing)).toBe(false);
  });
});
