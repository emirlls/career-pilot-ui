import { describe, expect, it } from 'vitest';
import { displayName } from './user';

describe('displayName', () => {
  it('joins the name and surname', () => {
    expect(displayName({ name: 'Ayşe', surname: 'Yılmaz', userName: 'ayse' })).toBe('Ayşe Yılmaz');
  });

  it('falls back to the user name', () => {
    expect(displayName({ name: null, surname: null, userName: 'ayse' })).toBe('ayse');
  });
});
