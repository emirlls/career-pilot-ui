import { MatchOutcome } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

export const outcomeTone: Record<MatchOutcome, BadgeTone> = {
  [MatchOutcome.Matched]: 'success',
  [MatchOutcome.Semantic]: 'primary',
  [MatchOutcome.Related]: 'info',
  [MatchOutcome.Missing]: 'danger',
  [MatchOutcome.NotMet]: 'warning',
  [MatchOutcome.Unknown]: 'neutral',
};

/** Explanation codes the UI has texts for (MatchExplanationCodes); anything else shows the raw code. */
export const EXPLANATION_CODES = [
  'SkillListed',
  'MentionedInResume',
  'SemanticallySimilar',
  'RelatedSkill',
  'NotFoundInResume',
  'ResumeHasNoSkillData',
  'LanguageListed',
  'LanguageLevelBelow',
  'ResumeHasNoLanguages',
  'ExperienceYearsMet',
  'ExperienceYearsBelow',
  'ExperienceDatesIncomplete',
  'PreferenceMatches',
  'PreferenceDiffers',
  'PreferenceNotSet',
  'RemoteJob',
] as const;

export type ExplanationCode = (typeof EXPLANATION_CODES)[number];

export const isExplanationCode = (code: string): code is ExplanationCode =>
  (EXPLANATION_CODES as readonly string[]).includes(code);
