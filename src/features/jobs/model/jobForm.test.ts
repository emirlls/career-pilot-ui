import { describe, expect, it } from 'vitest';
import { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import { applyRequirements, emptyJobForm, fromJobForm, isOpenOn } from './jobForm';

describe('closing date of a published job', () => {
  const today = new Date(2026, 11, 10, 15, 30);

  it('may be today, a later day or left empty', () => {
    expect(isOpenOn('2026-12-10', today)).toBe(true);
    expect(isOpenOn('2027-01-05', today)).toBe(true);
    expect(isOpenOn('', today)).toBe(true);
  });

  it('may not be a day that has passed', () => {
    expect(isOpenOn('2026-12-09', today)).toBe(false);
  });
});

describe('job form', () => {
  it('turns blanks into nulls and numbers', () => {
    const input = fromJobForm({
      ...emptyJobForm(),
      title: ' Dev ',
      minimumExperienceYears: '3',
      location: ' ',
    });
    expect(input.title).toBe('Dev');
    expect(input.minimumExperienceYears).toBe(3);
    expect(input.maximumExperienceYears).toBeNull();
    expect(input.location).toBeNull();
    expect(input.closingAt).toBeNull();
  });

  it('applies a requirements draft without erasing values the draft leaves empty', () => {
    const values = { ...emptyJobForm(), requiredSkills: ['Go'], location: 'Ankara' };
    const next = applyRequirements(values, {
      requiredSkills: ['C#', 'Redis'],
      preferredSkills: [],
      languageRequirements: ['English'],
      minimumExperienceYears: 5,
      maximumExperienceYears: null,
      workMode: JobWorkMode.Hybrid,
      employmentType: null,
      location: null,
    });
    expect(next.requiredSkills).toEqual(['C#', 'Redis']);
    expect(next.languageRequirements).toEqual(['English']);
    expect(next.minimumExperienceYears).toBe('5');
    expect(next.workMode).toBe(JobWorkMode.Hybrid);
    expect(next.employmentType).toBe(EmploymentType.FullTime);
    expect(next.location).toBe('Ankara');
  });
});
