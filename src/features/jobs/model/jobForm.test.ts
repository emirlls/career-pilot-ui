import { describe, expect, it } from 'vitest';
import { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import { applyRequirements, emptyJobForm, fromJobForm } from './jobForm';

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
