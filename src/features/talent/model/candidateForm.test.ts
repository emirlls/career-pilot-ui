import { describe, expect, it } from 'vitest';
import { CandidateSource } from '@/shared/domain/enums';
import { emptyCandidateForm, fromCandidateForm } from './candidateForm';

describe('fromCandidateForm', () => {
  it('trims text and sends blanks as null', () => {
    const input = fromCandidateForm({
      ...emptyCandidateForm(),
      fullName: '  Ayşe Yılmaz ',
      email: ' ',
      source: CandidateSource.Referral,
      tags: ['backend'],
    });
    expect(input).toEqual({
      fullName: 'Ayşe Yılmaz',
      email: null,
      phone: null,
      location: null,
      headline: null,
      source: CandidateSource.Referral,
      sourceDetail: null,
      tags: ['backend'],
    });
  });
});
