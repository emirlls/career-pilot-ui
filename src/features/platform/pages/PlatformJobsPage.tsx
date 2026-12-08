import { Briefcase, BriefcaseBusiness } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { JobStatus } from '@/shared/domain/enums';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName } from '@/shared/lib/enums';
import { ListCard } from '@/shared/ui/ListCard';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { PlatformJobRow } from '../components/PlatformJobRow';
import { SearchField } from '@/shared/ui/SearchField';
import { Toolbar } from '@/shared/ui/Toolbar';
import { usePlatformJobs } from '../queries';

type Scope = 'all' | 'company' | 'personal';

const scopeFilter: Record<Scope, boolean | undefined> = { all: undefined, company: false, personal: true };

export default function PlatformJobsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformJobs'));
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<Scope>('company');
  const [status, setStatus] = useState<JobStatus | ''>('');
  const filter = useDebouncedValue(search.trim(), 300);
  const jobs = usePlatformJobs(page, {
    filter: filter || undefined,
    isPersonal: scopeFilter[scope],
    status: status === '' ? undefined : status,
  });

  const resetPage =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return (
    <div>
      <PageHeader
        icon={<BriefcaseBusiness />}
        title={t('platform.jobs.title')}
        description={t('platform.jobs.subtitle')}
      />

      <Toolbar>
        <SearchField value={search} onChange={resetPage(setSearch)} placeholder={t('platform.jobs.search')} />
        <Select
          className="sm:w-40"
          value={status}
          aria-label={t('platform.jobs.status')}
          onChange={(e) =>
            resetPage(setStatus)(e.target.value === '' ? '' : (Number(e.target.value) as JobStatus))
          }
        >
          <option value="">{t('platform.jobs.anyStatus')}</option>
          {Object.values(JobStatus).map((value) => (
            <option key={value} value={value}>
              {t(`enums.JobStatus.${enumName(JobStatus, value)}`)}
            </option>
          ))}
        </Select>
        <Segmented
          ariaLabel={t('platform.jobs.scope')}
          value={scope}
          onChange={resetPage(setScope)}
          options={[
            { value: 'company', label: t('platform.jobs.company') },
            { value: 'personal', label: t('platform.jobs.personal') },
            { value: 'all', label: t('platform.jobs.all') },
          ]}
        />
      </Toolbar>

      {jobs.isPending ? (
        <Skeleton className="h-72" />
      ) : jobs.isError ? (
        <ErrorState error={jobs.error} onRetry={() => jobs.refetch()} />
      ) : jobs.data.items.length === 0 ? (
        <EmptyState icon={<Briefcase />} title={t('platform.noResults')} />
      ) : (
        <>
          <ListCard>
            {jobs.data.items.map((job) => (
              <PlatformJobRow key={job.id} job={job} />
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={jobs.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
