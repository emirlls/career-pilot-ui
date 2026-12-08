import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { ApplicationStage } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { countFor, EXIT_STAGES, furthestStage, ROUTE_STAGES } from '../model/route';
import type { DashboardStageCount } from '../types';

/**
 * Applications by stage as a route: each stage is a waypoint carrying its count, and the furthest stage reached
 * is the one point marked in the runway accent. Rejected and withdrawn applications sit beside the route.
 */
export function ApplicationRoute({ counts, total }: { counts: DashboardStageCount[]; total: number }) {
  const { t } = useTranslation();
  const current = furthestStage(counts);
  const stageLabel = (stage: ApplicationStage) =>
    t(`enums.ApplicationStage.${enumName(ApplicationStage, stage)}`);

  return (
    <div>
      <ol className="relative grid grid-cols-1 gap-3 sm:grid-cols-5 sm:gap-0">
        <div
          aria-hidden="true"
          className="absolute top-[1.375rem] right-[10%] left-[10%] hidden border-t-2 border-dashed border-border-strong sm:block"
        />
        {ROUTE_STAGES.map((stage) => {
          const count = countFor(counts, stage);
          const isCurrent = stage === current;
          return (
            <li key={stage} className="relative flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center">
              <span
                className={cn(
                  'relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 bg-surface font-display text-lg font-semibold tabular',
                  isCurrent
                    ? 'border-accent bg-accent text-[#1d1403] ring-6 ring-accent-soft'
                    : count > 0
                      ? 'border-primary text-primary'
                      : 'border-border-strong text-subtle',
                )}
              >
                {count}
              </span>
              <span className={cn('text-sm', count > 0 ? 'font-medium text-foreground' : 'text-muted')}>
                {stageLabel(stage)}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <div className="flex flex-wrap gap-2">
          {EXIT_STAGES.map((stage) => (
            <Badge key={stage} tone="outline">
              {stageLabel(stage)}: {countFor(counts, stage)}
            </Badge>
          ))}
        </div>
        <Link to={paths.applications} className="font-medium text-primary hover:underline">
          {t('dashboard.allApplications', { count: total })}
        </Link>
      </div>
    </div>
  );
}
