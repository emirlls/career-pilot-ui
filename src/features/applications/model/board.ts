import { ApplicationStage } from '@/shared/domain/enums';
import { enumValues } from '@/shared/lib/enums';
import type { JobApplication } from '../types';

/** Board columns in stage order, each newest first. */
export const groupByStage = (applications: JobApplication[]) =>
  enumValues(ApplicationStage).map((stage) => ({
    stage,
    items: applications
      .filter((a) => a.stage === stage)
      .sort((a, b) => (b.appliedAt ?? b.creationTime).localeCompare(a.appliedAt ?? a.creationTime)),
  }));

export const isClosedStage = (stage: ApplicationStage) =>
  stage === ApplicationStage.Rejected || stage === ApplicationStage.Withdrawn;

/**
 * Marker colour of each stage on the board. The offer is the destination, so it takes the runway accent as on
 * the dashboard's route; closed stages stay quiet.
 */
export const stageMarker: Record<ApplicationStage, string> = {
  [ApplicationStage.Saved]: 'bg-subtle',
  [ApplicationStage.Applied]: 'bg-info',
  [ApplicationStage.Assessment]: 'bg-primary/60',
  [ApplicationStage.Interview]: 'bg-primary',
  [ApplicationStage.Offer]: 'bg-accent',
  [ApplicationStage.Rejected]: 'bg-danger',
  [ApplicationStage.Withdrawn]: 'bg-border-strong',
};
