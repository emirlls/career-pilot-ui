import { Building2, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { CompanyLogo } from '@/features/company/components/CompanyLogo';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CreateCompanyDialog } from '../components/CreateCompanyDialog';
import { SearchField } from '@/shared/ui/SearchField';
import { Toolbar } from '@/shared/ui/Toolbar';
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
        icon={<Building2 />}
        title={t('platform.companies.title')}
        description={t('platform.companies.subtitle')}
        actions={createButton}
      />

      <Toolbar>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t('platform.companies.search')}
        />
      </Toolbar>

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
          <ListCard>
            {companies.data.items.map((company) => (
              <ListRowLink key={company.id} to={paths.adminCompany(company.id)}>
                <div className="flex items-center gap-4">
                  <CompanyLogo tenantId={company.id} name={company.name} size="md" />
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
                </div>
              </ListRowLink>
            ))}
          </ListCard>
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
