import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { classifyLoginError } from './accountErrors';

const oauthError = (message: string, code = 'invalid_grant') =>
  new ApiError({ message, code, kind: 'oauth', status: 400 });

describe('classifyLoginError', () => {
  it('recognises a wrong user name or password', () => {
    expect(classifyLoginError(oauthError('Invalid username or password!'))).toEqual({
      kind: 'invalidCredentials',
    });
  });

  it('recognises a locked out account', () => {
    expect(classifyLoginError(oauthError('The user account has been locked out.'))).toEqual({
      kind: 'lockedOut',
    });
  });

  it('keeps other failures generic', () => {
    expect(classifyLoginError(oauthError('Something else'))).toEqual({ kind: 'other' });
    expect(classifyLoginError(new ApiError({ message: 'x', kind: 'network' }))).toEqual({ kind: 'other' });
  });
});
