import { ResumeParseStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

export const isParseRunning = (status: ResumeParseStatus) =>
  status === ResumeParseStatus.Pending || status === ResumeParseStatus.Processing;

/** Waiting in the queue: the model is busy with earlier work. */
export const isParseQueued = (status: ResumeParseStatus) => status === ResumeParseStatus.Pending;

export const parseStatusTone: Record<ResumeParseStatus, BadgeTone> = {
  [ResumeParseStatus.Pending]: 'neutral',
  [ResumeParseStatus.Processing]: 'info',
  [ResumeParseStatus.Completed]: 'primary',
  [ResumeParseStatus.Approved]: 'success',
  [ResumeParseStatus.Failed]: 'danger',
};

/** The newest analysis version, which is the one the user reviews. */
export const latestParse = <T extends { version: number }>(parses: T[] | undefined) =>
  parses?.reduce<T | null>(
    (latest, parse) => (!latest || parse.version > latest.version ? parse : latest),
    null,
  ) ?? null;
