import { ApplicationStage } from '@/shared/domain/enums';
import type { DashboardStageCount } from '../types';

/** The forward path of an application; rejected and withdrawn ones leave the route. */
export const ROUTE_STAGES = [
  ApplicationStage.Saved,
  ApplicationStage.Applied,
  ApplicationStage.Assessment,
  ApplicationStage.Interview,
  ApplicationStage.Offer,
] as const;

export const EXIT_STAGES = [ApplicationStage.Rejected, ApplicationStage.Withdrawn] as const;

export const countFor = (counts: DashboardStageCount[], stage: ApplicationStage) =>
  counts.find((c) => c.stage === stage)?.count ?? 0;

/** The furthest stage that holds an application: the route's current position. */
export const furthestStage = (counts: DashboardStageCount[]) =>
  [...ROUTE_STAGES].reverse().find((stage) => countFor(counts, stage) > 0) ?? null;
