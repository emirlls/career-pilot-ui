import { toApiError } from '@/shared/api/errors';
import { paths } from '@/shared/config/paths';
import { ConsentType } from './enums';

/** The API refuses a feature that processes personal data until the user has accepted the consent it needs. */
export const CONSENT_REQUIRED = 'CareerPilot:Consent:001';

const isConsentName = (value: unknown): value is keyof typeof ConsentType =>
  typeof value === 'string' && Object.hasOwn(ConsentType, value);

/** The consent the API named in the error's data; the key's casing depends on the serializer. */
const missingConsent = (body: unknown) => {
  const data = (body as { error?: { data?: Record<string, unknown> | null } } | null)?.error?.data;
  if (!data) return null;
  const value = Object.entries(data).find(([key]) => key.toLowerCase() === 'consenttype')?.[1];
  return isConsentName(value) ? value : null;
};

/**
 * Where the user gives the consent a failed request was missing, or null when the error is not about a consent.
 * The link names the consent when the API did, so the account page can highlight it.
 */
export const consentLink = (error: unknown): string | null => {
  const apiError = toApiError(error);
  return apiError.code === CONSENT_REQUIRED ? paths.consents(missingConsent(apiError.data)) : null;
};
