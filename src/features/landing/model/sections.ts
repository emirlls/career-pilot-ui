/** Page sections reachable from the header, in page order; each id is also the anchor and the nav label key. */
export const LANDING_SECTIONS = ['journey', 'seekers', 'companies', 'privacy', 'guide'] as const;

export type LandingSection = (typeof LANDING_SECTIONS)[number];
