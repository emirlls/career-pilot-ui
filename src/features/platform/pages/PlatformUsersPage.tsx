import { Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { SearchField } from '../components/SearchField';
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
      <PageHeader title={t('platform.users.title')} description={t('platform.users.subtitle')} />

      <div className="mb-4">
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t('platform.users.search')}
        />
      </div>

      {users.isPending ? (
        <Skeleton className="h-72" />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyState icon={<Users />} title={t('platform.noResults')} />
      ) : (
        <>
          <Card>
            <ul className="divide-y divide-border">
              {users.data.items.map((user) => (
                <li key={user.id}>
                  <Link
                    to={paths.adminUser(user.id)}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-surface-2/60"
                  >
                    <Avatar name={displayName(user)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:text-primary">{displayName(user)}</p>
                      <p className="truncate text-sm text-muted">{user.email ?? user.userName}</p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {!user.isActive && <Badge tone="danger">{t('platform.users.blocked')}</Badge>}
                      {!user.emailConfirmed && (
                        <Badge tone="warning">{t('platform.users.unconfirmed')}</Badge>
                      )}
                    </div>
                    <p className="hidden w-28 text-right text-xs text-subtle sm:block">
                      {formatDate(user.creationTime)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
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
