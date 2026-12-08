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
