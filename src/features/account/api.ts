import { CAREER_PILOT, api } from '@/shared/api/http';
import type { ConsentType } from '@/shared/domain/enums';
import type { Consent, Onboarding, PersonalDataDeletion } from './types';

const base = `${CAREER_PILOT}/my-account`;

/** The confirmation word the API expects before erasing personal data. */
export const DELETION_CONFIRMATION = 'DELETE';

export const myAccountApi = {
  getOnboarding: () => api.get<Onboarding>(`${base}/onboarding`),
  getConsents: () => api.get<Consent[]>(`${base}/consents`),
  acceptConsent: (type: ConsentType, version: string) =>
    api.post<Consent>(`${base}/consents`, { type, version }),
  withdrawConsent: (type: ConsentType) => api.delete<Consent>(`${base}/consents/${type}`),
  deactivate: () => api.post<void>(`${base}/deactivate`),
  deletePersonalData: () =>
    api.post<PersonalDataDeletion>(`${base}/personal-data/deletion`, { confirmation: DELETION_CONFIRMATION }),
};
