import type { MatchReport } from '@/features/matches/types';
import type {
  CandidateIndexStatus,
  CandidateResumeAvailability,
  CandidateSource,
  CandidateStatus,
  EvaluationRecommendation,
  PipelineStage,
  ResumeParseStatus,
  TalentAuditAction,
  TalentTextSearchMode,
} from '@/shared/domain/enums';
import type { ParsedResume } from '@/shared/domain/resume';

export interface Candidate {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  headline: string | null;
  source: CandidateSource;
  sourceDetail: string | null;
  tags: string[];
  status: CandidateStatus;
  currentResumeId: string | null;
  creationTime: string;
  lastModificationTime: string | null;
}

export interface CandidateSaveInput {
  fullName: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  headline: string | null;
  source: CandidateSource;
  sourceDetail: string | null;
  tags: string[];
}

export interface CandidateListFilter {
  filter?: string;
  tag?: string;
  status?: CandidateStatus;
}

export interface CandidateResume {
  id: string;
  candidateId: string;
  version: number;
  fileName: string;
  contentType: string;
  sizeInBytes: number;
  uploadedAt: string;
  parseStatus: ResumeParseStatus;
  failureCode: string | null;
  attemptCount: number;
  parsedAt: string | null;
  approvedAt: string | null;
  indexStatus: CandidateIndexStatus;
  indexFailureCode: string | null;
  indexedAt: string | null;
  isCurrent: boolean;
  result: ParsedResume | null;
}

export interface CandidateNote {
  id: string;
  candidateId: string;
  authorUserId: string;
  content: string;
  creationTime: string;
  lastModificationTime: string | null;
}

export interface PipelineStageHistory {
  stage: PipelineStage;
  changedAt: string;
  changedByUserId: string;
  note: string | null;
}

export interface PipelineEntry {
  id: string;
  candidateId: string;
  jobId: string;
  stage: PipelineStage;
  history: PipelineStageHistory[];
  creationTime: string;
  lastModificationTime: string | null;
}

export interface PipelineEntryCreateInput {
  candidateId: string;
  jobId: string;
  stage?: PipelineStage;
  note?: string | null;
}

export interface EvaluationCriterion {
  name: string;
  rating: number;
  comment: string | null;
}

export interface CandidateEvaluation {
  id: string;
  pipelineEntryId: string;
  evaluatorUserId: string;
  recommendation: EvaluationRecommendation;
  summary: string;
  criteria: EvaluationCriterion[];
  creationTime: string;
  lastModificationTime: string | null;
}

export interface CandidateEvaluationSaveInput {
  recommendation: EvaluationRecommendation;
  summary: string;
  criteria: EvaluationCriterion[];
}

export interface TalentAuditEntry {
  id: string;
  candidateId: string | null;
  actorUserId: string;
  action: TalentAuditAction;
  occurredAt: string;
  targetId: string | null;
  details: string | null;
}

export interface TextRelevance {
  mode: TalentTextSearchMode;
  score: number;
  isRelevant: boolean;
  evidence: string | null;
  evidenceLabel: string | null;
}

/** The stored AI comparison of a pipeline candidate with the posting; computed once, replaced when its inputs change. */
export interface CandidateFitScore {
  pipelineEntryId: string;
  candidateId: string;
  jobId: string;
  candidateResumeId: string;
  overallScore: number | null;
  semanticMatchingUsed: boolean;
  scoredAt: string;
  /** False once the approved resume or the posting's requirements changed after scoring. */
  isCurrent: boolean;
  match: MatchReport;
  uncertainties: string[];
}

export interface TalentSearchItem {
  candidateId: string;
  fullName: string;
  headline: string | null;
  location: string | null;
  tags: string[];
  status: CandidateStatus;
  resumeAvailability: CandidateResumeAvailability;
  resumeId: string | null;
  indexStatus: CandidateIndexStatus | null;
  match: MatchReport | null;
  textRelevance: TextRelevance | null;
  uncertainties: string[];
}

export interface TalentSearchResult {
  totalCount: number;
  items: TalentSearchItem[];
  comparedCount: number;
  poolTruncated: boolean;
  textMode: TalentTextSearchMode;
  semanticMatchingUsed: boolean;
}

export interface TalentSearchCriteria {
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: number | null;
  text: string | null;
  tag: string | null;
  includeArchived: boolean;
}

export interface TalentJobSearchOptions {
  pipelineOnly?: boolean;
  tag?: string;
  includeArchived?: boolean;
}
