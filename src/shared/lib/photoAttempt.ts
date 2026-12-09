/** Loads of a photo before its initials stay: a missing photo fails twice from the browser cache at no cost. */
export const PHOTO_ATTEMPTS = 2;

/** How long the initials show before a failed photo is tried again (a passing network or rate-limit error). */
export const PHOTO_RETRY_DELAY_MS = 15_000;

/** The failed loads of one photo address; a new address starts over. */
export interface PhotoAttempt {
  src: string;
  failures: number;
  /** The photo is hidden and will be tried again. */
  canRetry: boolean;
  /** Waiting for that retry. */
  waiting: boolean;
}

export const photoFailed = (attempt: PhotoAttempt | null, src: string): PhotoAttempt => {
  const failures = (attempt?.src === src ? attempt.failures : 0) + 1;
  return { src, failures, canRetry: failures < PHOTO_ATTEMPTS, waiting: true };
};

export const photoRetry = (attempt: PhotoAttempt): PhotoAttempt =>
  attempt.canRetry ? { ...attempt, waiting: false } : attempt;

export const showsPhoto = (attempt: PhotoAttempt | null, src: string | null | undefined): src is string =>
  !!src && !(attempt?.src === src && attempt.waiting);
