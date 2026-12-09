import { describe, expect, it } from 'vitest';
import { loginWithReturn, paths, safeReturnUrl } from './paths';

describe('return urls', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/jobs/1?tab=matches')).toBe('/jobs/1?tab=matches');
  });

  it('rejects anything that could leave the app (open redirect)', () => {
    expect(safeReturnUrl('https://evil.example')).toBe('/');
    expect(safeReturnUrl('//evil.example')).toBe('/');
    expect(safeReturnUrl('/\\evil.example')).toBe('/');
    expect(safeReturnUrl('\\evil.example')).toBe('/');
    expect(safeReturnUrl('/\t/evil.example')).toBe('/');
    expect(safeReturnUrl('evil.example')).toBe('/');
    expect(safeReturnUrl('')).toBe('/');
    expect(safeReturnUrl(null)).toBe('/');
  });

  it('builds login and register links with the encoded target', () => {
    expect(loginWithReturn('/company/join?token=abc')).toBe(
      '/login?returnUrl=%2Fcompany%2Fjoin%3Ftoken%3Dabc',
    );
    expect(loginWithReturn('/jobs', 'register')).toBe('/register?returnUrl=%2Fjobs');
  });
});

describe('feature paths', () => {
  it('match the router', () => {
    expect(paths.resume('r1')).toBe('/resumes/r1');
    expect(paths.openings).toBe('/openings');
    expect(paths.opening('j1')).toBe('/openings/j1');
    expect(paths.job('j1')).toBe('/jobs/j1');
    expect(paths.interview('i1')).toBe('/interviews/i1');
    expect(paths.companyJob('c1')).toBe('/company/jobs/c1');
    expect(paths.candidate('c2')).toBe('/company/candidates/c2');
  });
});
