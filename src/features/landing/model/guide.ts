/** The two ways the product is used; each has its own numbered steps in the guide. */
export const GUIDE_AUDIENCES = ['seekers', 'companies'] as const;

export type GuideAudience = (typeof GUIDE_AUDIENCES)[number];

/** Step keys per audience, in the order they are done; texts live under landing.guide.<audience>.<step>. */
export const GUIDE_STEPS = {
  seekers: ['account', 'resume', 'jobs', 'apply', 'prepare'],
  companies: ['join', 'switch', 'post', 'review', 'team'],
} as const satisfies Record<GuideAudience, readonly string[]>;

export type GuideStep<A extends GuideAudience> = (typeof GUIDE_STEPS)[A][number];
