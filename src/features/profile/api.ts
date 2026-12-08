import { CAREER_PILOT, api } from '@/shared/api/http';
import type { IndividualProfile, ProfileBasics, ProfileDetails } from './types';

const base = `${CAREER_PILOT}/individual-profile/mine`;

/** Error code when the user has no profile yet (404). */
export const PROFILE_NOT_FOUND = 'CareerPilot:IndividualProfile:001';

export const profileApi = {
  getMine: () => api.get<IndividualProfile>(base),
  /** Creates the profile on first save. */
  updateBasics: (input: ProfileBasics) => api.put<IndividualProfile>(base, input),
  /** Sections and preferences are replaced as a whole. */
  updateDetails: (input: ProfileDetails) => api.put<IndividualProfile>(`${base}/details`, input),
};
