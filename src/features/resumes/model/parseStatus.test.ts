import { describe, expect, it } from 'vitest';
import { ResumeParseStatus } from '@/shared/domain/enums';
import { hasFirstResult, isParseQueued, isParseRunning, latestParse } from './parseStatus';

describe('resume parse status', () => {
  it('treats pending and processing as running', () => {
    expect(isParseRunning(ResumeParseStatus.Pending)).toBe(true);
    expect(isParseRunning(ResumeParseStatus.Processing)).toBe(true);
    expect(isParseRunning(ResumeParseStatus.Completed)).toBe(false);
  });

  it('treats only pending as queued', () => {
    expect(isParseQueued(ResumeParseStatus.Pending)).toBe(true);
    expect(isParseQueued(ResumeParseStatus.Processing)).toBe(false);
  });

  it('shows the first result of a running analysis once it is saved', () => {
    const overview = { skills: [] };
    expect(hasFirstResult({ status: ResumeParseStatus.Processing, result: overview })).toBe(true);
    expect(hasFirstResult({ status: ResumeParseStatus.Pending, result: overview })).toBe(true);
    expect(hasFirstResult({ status: ResumeParseStatus.Processing, result: null })).toBe(false);
    expect(hasFirstResult({ status: ResumeParseStatus.Completed, result: overview })).toBe(false);
  });

  it('picks the newest version', () => {
    expect(latestParse([{ version: 1 }, { version: 3 }, { version: 2 }])).toEqual({ version: 3 });
    expect(latestParse([])).toBeNull();
    expect(latestParse(undefined)).toBeNull();
  });
});
