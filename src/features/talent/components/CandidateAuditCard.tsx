import { History } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { TalentAuditAction } from '@/shared/domain/enums';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useCandidateAudit } from '../queries';

/** Who did what to the candidate's record; loaded only when opened, since few visits need it. */
export function CandidateAuditCard({ candidateId }: { candidateId: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const audit = useCandidateAudit(candidateId, page, open);

  return (
    <Card>
      <CardHeader
        title={t('talent.audit.title')}
        description={t('talent.audit.subtitle')}
        icon={<History />}
        actions={
          !open && (
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              {t('talent.audit.show')}
            </Button>
          )
        }
      />
      {open && (
        <CardContent>
          {audit.isPending ? (
            <Skeleton className="h-24" />
          ) : audit.isError ? (
            <ErrorState error={audit.error} onRetry={() => audit.refetch()} />
          ) : audit.data.items.length === 0 ? (
            <p className="text-sm text-muted">{t('talent.audit.empty')}</p>
          ) : (
            <>
              <ol className="relative space-y-3 border-l border-border pl-5 text-sm">
                {audit.data.items.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-primary bg-surface" />
                    <p>
                      <span className="font-medium">
                        {t(`enums.TalentAuditAction.${enumName(TalentAuditAction, entry.action)}`)}
                      </span>{' '}
                      <span className="text-muted">{formatDateTime(entry.occurredAt)}</span>
                    </p>
                    {entry.details && <p className="text-muted">{entry.details}</p>}
                  </li>
                ))}
              </ol>
              <Pagination
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
                totalCount={audit.data.totalCount}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}
