import { Briefcase } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { JobStatus } from '@/shared/domain/enums';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { initials } from '@/shared/lib/color';
import { ListCard, ListRowLink, RowTile } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { DEFAULT_PAGE_SIZE, type PagedResult } from '@/shared/api/types';
import { jobStatusTone } from '../model/jobStatus';
import type { Job } from '../types';
import { JobMeta } from './JobMeta';

/** Skills shown on a row before the rest collapse into a count. */
const SKILL_PREVIEW = 6;

export function JobList({
  query,
  page,
  onPageChange,
  linkTo,
  showStatus,
  emptyAction,
  empty,
}: {
  query: {
    data?: PagedResult<Job>;
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  page: number;
  onPageChange: (page: number) => void;
  linkTo: (job: Job) => string;
  showStatus?: boolean;
  emptyAction?: ReactNode;
  /** Replaces the default empty-state texts, which invite the user to add a job. */
  empty?: { title: string; description: string };
}) {
  const { t } = useTranslation();

  if (query.isPending) return <Skeleton className="h-64" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (!query.data?.items.length) {
    return (
      <EmptyState
        icon={<Briefcase />}
        title={empty?.title ?? t('jobs.emptyTitle')}
        description={empty?.description ?? t('jobs.emptyText')}
        action={emptyAction}
      />
    );
  }

  return (
    <div>
      <ListCard>
        {query.data.items.map((job) => (
          <ListRowLink key={job.id} to={linkTo(job)} className="items-start">
            <div className="flex items-start gap-4">
              <RowTile>{initials(job.companyName)}</RowTile>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <div className="min-w-0">
                    <p className="font-display text-lg leading-snug font-semibold group-hover:text-primary">
                      {job.title}
                    </p>
                    <p className="text-sm text-muted">{job.companyName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {showStatus && (
                      <Badge tone={jobStatusTone[job.status]}>
                        {t(`enums.JobStatus.${enumName(JobStatus, job.status)}`)}
                      </Badge>
                    )}
                    <span className="text-xs text-subtle">{formatRelative(job.creationTime)}</span>
                  </div>
                </div>
                <div className="mt-2">
                  <JobMeta job={job} />
                </div>
                {job.requiredSkills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.requiredSkills.slice(0, SKILL_PREVIEW).map((skill) => (
                      <span key={skill} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">
                        {skill}
                      </span>
                    ))}
                    {job.requiredSkills.length > SKILL_PREVIEW && (
                      <span className="px-1 py-0.5 text-xs text-subtle">
                        +{job.requiredSkills.length - SKILL_PREVIEW}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </ListRowLink>
        ))}
      </ListCard>
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={query.data.totalCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}
