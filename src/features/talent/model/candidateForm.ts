import { CandidateSource } from '@/shared/domain/enums';
import type { Candidate, CandidateSaveInput } from '../types';

export interface CandidateFormValues {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  source: CandidateSource;
  sourceDetail: string;
  tags: string[];
}

export const emptyCandidateForm = (): CandidateFormValues => ({
  fullName: '',
  email: '',
  phone: '',
  location: '',
  headline: '',
  source: CandidateSource.Sourced,
  sourceDetail: '',
  tags: [],
});

export const toCandidateForm = (candidate: Candidate): CandidateFormValues => ({
  fullName: candidate.fullName,
  email: candidate.email ?? '',
  phone: candidate.phone ?? '',
  location: candidate.location ?? '',
  headline: candidate.headline ?? '',
  source: candidate.source,
  sourceDetail: candidate.sourceDetail ?? '',
  tags: candidate.tags,
});

const optional = (value: string) => value.trim() || null;

export const fromCandidateForm = (values: CandidateFormValues): CandidateSaveInput => ({
  fullName: values.fullName.trim(),
  email: optional(values.email),
  phone: optional(values.phone),
  location: optional(values.location),
  headline: optional(values.headline),
  source: values.source,
  sourceDetail: optional(values.sourceDetail),
  tags: values.tags,
});
