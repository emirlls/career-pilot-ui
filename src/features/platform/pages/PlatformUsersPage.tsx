import { Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { UserAvatar } from '@/shared/ui/UserAvatar';
import { Badge } from '@/shared/ui/Badge';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { SearchField } from '@/shared/ui/SearchField';
import { Toolbar } from '@/shared/ui/Toolbar';
import { displayName } from '../model/user';
import { usePlatformUsers } from '../queries';

export default function PlatformUsersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformUsers'));
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const filter = useDebouncedValue(search.trim(), 300);
  const users = usePlatformUsers(page, { filter: filter || undefined });

  return (
    <div>
      <PageHeader
        icon={<Users />}
        title={t('platform.users.title')}
        description={t('platform.users.subtitle')}
      />

      <Toolbar>
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t('platform.users.search')}
        />
      </Toolbar>

      {users.isPending ? (
        <Skeleton className="h-72" />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyState icon={<Users />} title={t('platform.noResults')} />
      ) : (
        <>
          <ListCard>
            {users.data.items.map((user) => (
              <ListRowLink key={user.id} to={paths.adminUser(user.id)}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <UserAvatar userId={user.id} name={displayName(user)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium group-hover:text-primary">{displayName(user)}</p>
                    <p className="truncate text-sm text-muted">{user.email ?? user.userName}</p>
                  </div>
                  {/* On phones the badges drop under the name so it is never squeezed. */}
                  <div className="flex flex-wrap gap-1.5 empty:hidden max-sm:basis-full max-sm:pl-14 sm:justify-end">
                    {!user.isActive && <Badge tone="danger">{t('platform.users.blocked')}</Badge>}
                    {!user.emailConfirmed && <Badge tone="warning">{t('platform.users.unconfirmed')}</Badge>}
                  </div>
                  <p className="hidden w-28 text-right text-xs text-subtle sm:block">
                    {formatDate(user.creationTime)}
                  </p>
                </div>
              </ListRowLink>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={users.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
