import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { CONSENT_REQUIRED, consentLink } from './consents';

const apiError = (code: string, data?: Record<string, unknown>) =>
  new ApiError({
    message: 'm',
    kind: 'http',
    status: 403,
    code,
    data: { error: { code, message: 'm', data } },
  });

describe('consentLink', () => {
  it('points at the missing consent on the account page', () => {
    expect(consentLink(apiError(CONSENT_REQUIRED, { ConsentType: 'AiProcessing' }))).toBe(
      '/account?consent=AiProcessing#consents',
    );
  });

  it('reads the consent type whatever the casing of its key', () => {
    expect(consentLink(apiError(CONSENT_REQUIRED, { consentType: 'PrivacyNotice' }))).toBe(
      '/account?consent=PrivacyNotice#consents',
    );
  });

  it('points at the consents section when the consent is not named or unknown', () => {
    expect(consentLink(apiError(CONSENT_REQUIRED))).toBe('/account#consents');
    expect(consentLink(apiError(CONSENT_REQUIRED, { ConsentType: 'Marketing' }))).toBe('/account#consents');
  });

  it('gives no link for other errors', () => {
    expect(consentLink(apiError('CareerPilot:JobApplication:001'))).toBeNull();
    expect(consentLink(new Error('boom'))).toBeNull();
  });
});
