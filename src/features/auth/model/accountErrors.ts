import type { ApiError } from '@/shared/api/errors';

/** Why /connect/token refused a password sign-in, as far as the login page tells the reasons apart. */
export type LoginFailure = { kind: 'invalidCredentials' } | { kind: 'lockedOut' } | { kind: 'other' };

/**
 * OpenIddict answers every refused sign-in with invalid_grant; only the description (not localized by the API)
 * tells the reasons apart.
 */
export const classifyLoginError = (error: ApiError): LoginFailure => {
  if (error.kind !== 'oauth' || error.code !== 'invalid_grant') return { kind: 'other' };
  if (/invalid user ?name or password/i.test(error.message)) return { kind: 'invalidCredentials' };
  if (/locked out/i.test(error.message)) return { kind: 'lockedOut' };
  return { kind: 'other' };
};
