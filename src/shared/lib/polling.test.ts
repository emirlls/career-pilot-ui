import { describe, expect, it } from 'vitest';
import { pollWhile } from './polling';

describe('pollWhile', () => {
  const interval = pollWhile<{ done: boolean }>((data) => !data.done, 1000);

  it('polls while the item runs', () => {
    expect(interval({ state: { data: { done: false } } })).toBe(1000);
  });

  it('stops once it settled or before data arrived', () => {
    expect(interval({ state: { data: { done: true } } })).toBe(false);
    expect(interval({ state: { data: undefined } })).toBe(false);
  });
});
