import { Briefcase } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { JobStatus } from '@/shared/domain/enums';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { DEFAULT_PAGE_SIZE, type PagedResult } from '@/shared/api/types';
import { jobStatusTone } from '../model/jobStatus';
import type { Job } from '../types';
import { JobMeta } from './JobMeta';

export function JobList({
  query,
  page,
  onPageChange,
  linkTo,
  showStatus,
  emptyAction,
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
}) {
  const { t } = useTranslation();

  if (query.isPending) return <Skeleton className="h-64" />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (!query.data?.items.length) {
    return (
      <EmptyState
        icon={<Briefcase />}
        title={t('jobs.emptyTitle')}
        description={t('jobs.emptyText')}
        action={emptyAction}
      />
    );
  }

  return (
    <div>
      <Card>
        <ul className="divide-y divide-border">
          {query.data.items.map((job) => (
            <li key={job.id}>
              <Link to={linkTo(job)} className="group block px-5 py-4 transition hover:bg-surface-2/60">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold group-hover:text-primary">{job.title}</p>
                    <p className="text-sm">{job.companyName}</p>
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
                  <p className="mt-2 truncate text-sm text-muted">
                    {job.requiredSkills.slice(0, 8).join(', ')}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={query.data.totalCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}
