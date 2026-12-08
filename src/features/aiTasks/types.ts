import type {
  AiTaskKind,
  AiTaskStatus,
  AssistantRetrievalMode,
  AssistantSourceType,
  EmploymentType,
  JobWorkMode,
} from '@/shared/domain/enums';

export interface JobRequirements {
  requiredSkills: string[];
  preferredSkills: string[];
  languageRequirements: string[];
  minimumExperienceYears: number | null;
  maximumExperienceYears: number | null;
  workMode: JobWorkMode | null;
  employmentType: EmploymentType | null;
  location: string | null;
}

export interface AssistantCitation {
  /** The marker used in the answer text, e.g. "S1". */
  id: string;
  sourceType: AssistantSourceType;
  sourceId: string;
  label: string;
  excerpt: string;
}

export interface AssistantAnswer {
  answer: string;
  /** False: the answer does not rest on the user's own sources and must be shown as such. */
  grounded: boolean;
  retrievalMode: AssistantRetrievalMode;
  searchedSourceCount: number;
  citations: AssistantCitation[];
}

export interface AiTask {
  id: string;
  kind: AiTaskKind;
  jobId: string | null;
  status: AiTaskStatus;
  result: string | null;
  jobRequirements: JobRequirements | null;
  assistantAnswer: AssistantAnswer | null;
  modelName: string | null;
  failureCode: string | null;
  attemptCount: number;
  creationTime: string;
  startedAt: string | null;
  completedAt: string | null;
}
