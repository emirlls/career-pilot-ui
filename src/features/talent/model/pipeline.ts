import { CandidateIndexStatus, EvaluationRecommendation, PipelineStage } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';
import type { PipelineEntry } from '../types';

/** Stages a candidate moves through, in order; Rejected and Withdrawn end the process. */
export const PIPELINE_FLOW = [
  PipelineStage.Sourced,
  PipelineStage.Screening,
  PipelineStage.Interview,
  PipelineStage.Assessment,
  PipelineStage.Offer,
  PipelineStage.Hired,
] as const;

export const PIPELINE_EXITS = [PipelineStage.Rejected, PipelineStage.Withdrawn] as const;

export const isExitStage = (stage: PipelineStage) =>
  (PIPELINE_EXITS as readonly PipelineStage[]).includes(stage);

/** Entries grouped by stage, every stage present so empty columns still render. */
export const groupByPipelineStage = (entries: PipelineEntry[]) => {
  const groups = new Map<PipelineStage, PipelineEntry[]>(
    [...PIPELINE_FLOW, ...PIPELINE_EXITS].map((stage) => [stage, []]),
  );
  for (const entry of entries) groups.get(entry.stage)?.push(entry);
  return groups;
};

export const recommendationTone: Record<EvaluationRecommendation, BadgeTone> = {
  [EvaluationRecommendation.StrongNo]: 'danger',
  [EvaluationRecommendation.No]: 'warning',
  [EvaluationRecommendation.Neutral]: 'neutral',
  [EvaluationRecommendation.Yes]: 'primary',
  [EvaluationRecommendation.StrongYes]: 'success',
};

export const indexStatusTone: Record<CandidateIndexStatus, BadgeTone> = {
  [CandidateIndexStatus.NotIndexed]: 'neutral',
  [CandidateIndexStatus.Pending]: 'neutral',
  [CandidateIndexStatus.Processing]: 'info',
  [CandidateIndexStatus.Indexed]: 'success',
  [CandidateIndexStatus.Failed]: 'danger',
};

export const isIndexRunning = (status: CandidateIndexStatus) =>
  status === CandidateIndexStatus.Pending || status === CandidateIndexStatus.Processing;
