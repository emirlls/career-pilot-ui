import { Building2, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CreateCompanyDialog } from '../components/CreateCompanyDialog';
import { SearchField } from '../components/SearchField';
import { usePlatformCompanies } from '../queries';

export default function PlatformCompaniesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformCompanies'));
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const filter = useDebouncedValue(search.trim(), 300);
  const companies = usePlatformCompanies(page, { filter: filter || undefined });

  const createButton = (
    <Can permission={PlatformPermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('platform.companies.create')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader
        title={t('platform.companies.title')}
        description={t('platform.companies.subtitle')}
        actions={createButton}
      />

      <div className="mb-4">
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t('platform.companies.search')}
        />
      </div>

      {companies.isPending ? (
        <Skeleton className="h-72" />
      ) : companies.isError ? (
        <ErrorState error={companies.error} onRetry={() => companies.refetch()} />
      ) : companies.data.items.length === 0 ? (
        <EmptyState
          icon={<Building2 />}
          title={filter ? t('platform.noResults') : t('platform.companies.empty')}
          action={filter ? undefined : createButton}
        />
      ) : (
        <>
          <Card>
            <ul className="divide-y divide-border">
              {companies.data.items.map((company) => (
                <li key={company.id}>
                  <Link
                    to={paths.adminCompany(company.id)}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-surface-2/60"
                  >
                    <Avatar name={company.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:text-primary">{company.name}</p>
                      <p className="text-sm text-muted">
                        {t('platform.companies.since', { date: formatDate(company.creationTime) })}
                      </p>
                    </div>
                    <dl className="hidden gap-6 text-right text-sm sm:flex">
                      <div>
                        <dt className="text-xs text-subtle">{t('platform.companies.members')}</dt>
                        <dd className="tabular font-medium">{company.activeMembers}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">{t('platform.companies.jobs')}</dt>
                        <dd className="tabular font-medium">{company.jobs}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-subtle">{t('platform.companies.candidates')}</dt>
                        <dd className="tabular font-medium">{company.candidates}</dd>
                      </div>
                    </dl>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={companies.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}

      <CreateCompanyDialog open={creating} onOpenChange={setCreating} />
    </div>
  );
}
