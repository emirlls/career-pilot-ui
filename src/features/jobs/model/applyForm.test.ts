import { describe, expect, it } from 'vitest';
import type { ResumeDocument } from '@/features/resumes/types';
import { preferredResumeId } from './applyForm';

const resume = (id: string, uploadedAt: string, isDefault = false): ResumeDocument => ({
  id,
  fileName: `${id}.pdf`,
  contentType: 'application/pdf',
  sizeInBytes: 1,
  sha256: id,
  currentParseVersion: 1,
  isDefault,
  uploadedAt,
});

describe('preferredResumeId', () => {
  it('offers the default resume first', () => {
    expect(
      preferredResumeId([resume('a', '2026-12-01T00:00:00Z'), resume('b', '2026-11-01T00:00:00Z', true)]),
    ).toBe('b');
  });

  it('falls back to the newest upload', () => {
    expect(
      preferredResumeId([resume('a', '2026-11-01T00:00:00Z'), resume('b', '2026-12-01T00:00:00Z')]),
    ).toBe('b');
  });

  it('is empty without resumes', () => {
    expect(preferredResumeId([])).toBe('');
  });
});
