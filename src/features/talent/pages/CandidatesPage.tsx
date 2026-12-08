import { Plus, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { CandidateSource, CandidateStatus } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CandidateFormDialog } from '../components/CandidateFormDialog';
import { useCandidates } from '../queries';

export default function CandidatesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.candidates'));
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [status, setStatus] = useState<CandidateStatus>(CandidateStatus.Active);
  const [creating, setCreating] = useState(false);
  const filter = useDebouncedValue(search.trim(), 300);
  const tagFilter = useDebouncedValue(tag.trim(), 300);
  const candidates = useCandidates(page, {
    filter: filter || undefined,
    tag: tagFilter || undefined,
    status,
  });

  const resetPage =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const addButton = (
    <Can scope="company" permission={CandidatePermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('talent.candidates.add')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader
        title={t('talent.candidates.title')}
        description={t('talent.candidates.subtitle')}
        actions={addButton}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <Input
            type="search"
            className="pl-9"
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            placeholder={t('talent.candidates.searchPlaceholder')}
            aria-label={t('talent.candidates.searchPlaceholder')}
          />
        </div>
        <Input
          className="sm:w-44"
          value={tag}
          onChange={(e) => resetPage(setTag)(e.target.value)}
          placeholder={t('talent.candidates.tagFilter')}
          aria-label={t('talent.candidates.tagFilter')}
        />
        <Segmented
          ariaLabel={t('talent.candidates.statusFilter')}
          value={status}
          onChange={resetPage(setStatus)}
          options={[
            { value: CandidateStatus.Active, label: t('enums.CandidateStatus.Active') },
            { value: CandidateStatus.Archived, label: t('enums.CandidateStatus.Archived') },
          ]}
        />
      </div>

      {candidates.isPending ? (
        <Skeleton className="h-72" />
      ) : candidates.isError ? (
        <ErrorState error={candidates.error} onRetry={() => candidates.refetch()} />
      ) : candidates.data.items.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title={filter || tagFilter ? t('talent.candidates.noResults') : t('talent.candidates.emptyTitle')}
          description={
            filter || tagFilter ? t('talent.candidates.noResultsText') : t('talent.candidates.emptyText')
          }
          action={!filter && !tagFilter ? addButton : undefined}
        />
      ) : (
        <>
          <Card>
            <ul className="divide-y divide-border">
              {candidates.data.items.map((candidate) => (
                <li key={candidate.id}>
                  <Link
                    to={paths.candidate(candidate.id)}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-surface-2/60"
                  >
                    <Avatar name={candidate.fullName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium group-hover:text-primary">{candidate.fullName}</p>
                      <p className="truncate text-sm text-muted">
                        {[candidate.headline, candidate.location].filter(Boolean).join(', ') ||
                          t('talent.candidates.noHeadline')}
                      </p>
                    </div>
                    <div className="hidden flex-wrap justify-end gap-1.5 md:flex">
                      {candidate.tags.slice(0, 3).map((item) => (
                        <Badge key={item} tone="outline">
                          {item}
                        </Badge>
                      ))}
                    </div>
                    <div className="hidden w-36 text-right sm:block">
                      <p className="text-sm">
                        {t(`enums.CandidateSource.${enumName(CandidateSource, candidate.source)}`)}
                      </p>
                      <p className="text-xs text-subtle">{formatRelative(candidate.creationTime)}</p>
                    </div>
                    {!candidate.currentResumeId && (
                      <Badge tone="warning" className="shrink-0">
                        {t('talent.candidates.noResume')}
                      </Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={candidates.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}

      <CandidateFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(candidate) => navigate(paths.candidate(candidate.id))}
      />
    </div>
  );
}
