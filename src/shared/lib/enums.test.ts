import { describe, expect, it } from 'vitest';
import { ApplicationStage } from '@/shared/domain/enums';
import { enumName, enumValues } from './enums';

describe('enum helpers', () => {
  it('names a value', () => {
    expect(enumName(ApplicationStage, ApplicationStage.Interview)).toBe('Interview');
  });

  it('lists values in declaration order', () => {
    expect(enumValues(ApplicationStage)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('rejects unknown values', () => {
    expect(() => enumName(ApplicationStage, 99 as ApplicationStage)).toThrow();
  });
});
