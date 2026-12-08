import { FileText, Trash2, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { CandidateStatus } from '@/shared/domain/enums';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CandidateResumesDialog } from '../components/CandidateResumesDialog';
import { SearchField } from '../components/SearchField';
import { useDeletePlatformCandidate, usePlatformCandidates } from '../queries';
import type { PlatformCandidate } from '../types';

export default function PlatformCandidatesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformCandidates'));
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const tenantId = params.get('tenantId') ?? undefined;
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<PlatformCandidate | null>(null);
  const filter = useDebouncedValue(search.trim(), 300);
  const candidates = usePlatformCandidates(page, { filter: filter || undefined, tenantId });
  const remove = useDeletePlatformCandidate();
  const companyName = tenantId ? candidates.data?.items[0]?.tenantName : null;

  return (
    <div>
      <PageHeader title={t('platform.candidates.title')} description={t('platform.candidates.subtitle')} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t('platform.candidates.search')}
        />
        {tenantId && (
          <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
            <X /> {companyName ?? t('platform.candidates.oneCompany')}
          </Button>
        )}
      </div>

      {candidates.isPending ? (
        <Skeleton className="h-72" />
      ) : candidates.isError ? (
        <ErrorState error={candidates.error} onRetry={() => candidates.refetch()} />
      ) : candidates.data.items.length === 0 ? (
        <EmptyState icon={<UsersRound />} title={t('platform.noResults')} />
      ) : (
        <>
          <Card>
            <ul className="divide-y divide-border">
              {candidates.data.items.map((candidate) => (
                <li key={candidate.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <Avatar name={candidate.fullName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{candidate.fullName}</p>
                    <p className="truncate text-sm text-muted">
                      {[candidate.headline, candidate.email].filter(Boolean).join(', ') || '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-subtle">
                      {candidate.tenantName ?? t('platform.deletedCompany')},{' '}
                      {formatDate(candidate.creationTime)}
                    </p>
                  </div>
                  {candidate.status === CandidateStatus.Archived && (
                    <Badge tone="outline">{t('enums.CandidateStatus.Archived')}</Badge>
                  )}
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setViewing(candidate)}>
                      <FileText /> {t('platform.candidates.resumes')}
                    </Button>
                    <Can permission={PlatformPermissions.Delete}>
                      <Button
                        variant="danger-ghost"
                        size="sm"
                        aria-label={t('common.delete')}
                        loading={remove.isPending && remove.variables === candidate.id}
                        onClick={async () => {
                          const ok = await confirm({
                            title: t('platform.candidates.deleteTitle'),
                            description: t('platform.candidates.deleteText', { name: candidate.fullName }),
                            confirmLabel: t('common.delete'),
                            tone: 'danger',
                          });
                          if (ok) remove.mutate(candidate.id);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </Can>
                  </div>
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

      <CandidateResumesDialog candidate={viewing} onOpenChange={(open) => !open && setViewing(null)} />
    </div>
  );
}
