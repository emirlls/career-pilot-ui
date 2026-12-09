import { describe, expect, it } from 'vitest';
import { PHOTO_ATTEMPTS, photoFailed, photoRetry, showsPhoto, type PhotoAttempt } from './photoAttempt';

const src = 'https://api/photos/users/u1';

describe('photo attempts', () => {
  it('shows a photo until it fails, then the initials', () => {
    expect(showsPhoto(null, src)).toBe(true);
    expect(showsPhoto(null, undefined)).toBe(false);
    expect(showsPhoto(photoFailed(null, src), src)).toBe(false);
  });

  it('tries a failed photo once more, then keeps the initials', () => {
    let attempt: PhotoAttempt | null = photoFailed(null, src);
    expect(attempt.failures).toBe(1);
    expect(attempt.canRetry).toBe(true);

    attempt = photoRetry(attempt);
    expect(showsPhoto(attempt, src)).toBe(true);

    attempt = photoFailed(attempt, src);
    expect(attempt.failures).toBe(PHOTO_ATTEMPTS);
    expect(attempt.canRetry).toBe(false);
    expect(showsPhoto(attempt, src)).toBe(false);
  });

  it('starts over for a new photo', () => {
    const failedTwice = photoFailed(photoRetry(photoFailed(null, src)), src);

    expect(showsPhoto(failedTwice, `${src}?v=2`)).toBe(true);
    expect(photoFailed(failedTwice, `${src}?v=2`).failures).toBe(1);
  });
});
