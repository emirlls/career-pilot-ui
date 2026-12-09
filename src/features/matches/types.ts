import type {
  JobMatchStatus,
  MatchCriterion,
  MatchEvidenceSource,
  MatchOutcome,
} from '@/shared/domain/enums';

/** Which job a match compares with: one of the user's saved jobs, or a company's open posting. */
export type MatchSource = 'personal' | 'opening';

export interface RequirementMatch {
  criterion: MatchCriterion;
  requirement: string;
  outcome: MatchOutcome;
  /** A fixed code (MatchExplanationCodes) the UI localizes. */
  explanation: string;
  candidateValue: string | null;
  /** Masked resume text the outcome rests on. */
  evidence: string | null;
  evidenceSource: MatchEvidenceSource | null;
  evidenceLabel: string | null;
  confidence: number | null;
  weight: number;
  credit: number;
}

export interface MatchScoring {
  requiredSkillWeight: number;
  preferredSkillWeight: number;
  languageWeight: number;
  experienceWeight: number;
  preferenceWeight: number;
  semanticCredit: number;
  relatedCredit: number;
  languageLevelBelowCredit: number;
  semanticThreshold: number;
}

export interface MatchReport {
  overallMatch: number | null;
  /** 0–1: the share of requirements the resume could be compared on. */
  coverage: number;
  scoringVersion: string;
  semanticMatchingUsed: boolean;
  matchedSkills: string[];
  semanticSkills: string[];
  relatedSkills: string[];
  missingSkills: string[];
  unknownRequirements: string[];
  requirements: RequirementMatch[];
  scoring: MatchScoring;
}

export interface JobMatch {
  id: string;
  jobId: string;
  resumeDocumentId: string;
  resumeParseId: string;
  status: JobMatchStatus;
  overallScore: number | null;
  scoringVersion: string;
  embeddingModel: string | null;
  semanticMatchingUsed: boolean;
  report: MatchReport | null;
  failureCode: string | null;
  attemptCount: number;
  creationTime: string;
  completedAt: string | null;
}
