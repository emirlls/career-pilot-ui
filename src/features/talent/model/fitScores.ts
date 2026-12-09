import type { CandidateFitScore, PipelineEntry } from '../types';

export const scoresByEntry = (scores: CandidateFitScore[] | undefined) =>
  new Map((scores ?? []).map((score) => [score.pipelineEntryId, score]));

/** Highest score first; candidates without a score keep their order after the scored ones. */
export const sortByFitScore = (entries: PipelineEntry[], scores: Map<string, CandidateFitScore>) => {
  const valueOf = (entry: PipelineEntry) => scores.get(entry.id)?.overallScore ?? -1;
  return [...entries].sort((a, b) => valueOf(b) - valueOf(a));
};
