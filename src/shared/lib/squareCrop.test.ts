import { describe, expect, it } from 'vitest';
import { squareCrop } from './squareCrop';

describe('squareCrop', () => {
  it('keeps the middle of a wide image', () => {
    expect(squareCrop(400, 300)).toEqual({ sx: 50, sy: 0, size: 300 });
  });

  it('keeps the middle of a tall image', () => {
    expect(squareCrop(300, 400)).toEqual({ sx: 0, sy: 50, size: 300 });
  });

  it('keeps a square image whole', () => {
    expect(squareCrop(256, 256)).toEqual({ sx: 0, sy: 0, size: 256 });
  });
});
