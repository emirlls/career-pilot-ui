/** TalentConstants.Uncertainties: what limits a search result; the UI explains each one. */
export const UNCERTAINTY_CODES = [
  'NoApprovedResume',
  'NotIndexed',
  'SemanticUnavailable',
  'UnknownRequirements',
  'LowCoverage',
  'LexicalOnly',
] as const;

export type UncertaintyCode = (typeof UNCERTAINTY_CODES)[number];

export const isUncertaintyCode = (code: string): code is UncertaintyCode =>
  (UNCERTAINTY_CODES as readonly string[]).includes(code);
