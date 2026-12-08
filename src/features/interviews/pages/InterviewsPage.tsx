import { Mic, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { InterviewLanguage, InterviewPracticeStatus } from '@/shared/domain/enums';
import { InterviewPracticePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CreatePracticeDialog } from '../components/CreatePracticeDialog';
import { answeredCount } from '../model/status';
import { useInterviewPractices } from '../queries';

export default function InterviewsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.interviews'));
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const practices = useInterviewPractices(page);

  const addButton = (
    <Can permission={InterviewPracticePermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('interviews.add')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader title={t('interviews.title')} description={t('interviews.subtitle')} actions={addButton} />
      {practices.isPending ? (
        <Skeleton className="h-64" />
      ) : practices.isError ? (
        <ErrorState error={practices.error} onRetry={() => practices.refetch()} />
      ) : practices.data.items.length === 0 ? (
        <EmptyState
          icon={<Mic />}
          title={t('interviews.emptyTitle')}
          description={t('interviews.emptyText')}
          action={addButton}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {practices.data.items.map((practice) => {
              const answered = answeredCount(practice);
              const total = practice.questions.length;
              return (
                <Link key={practice.id} to={paths.interview(practice.id)} className="group">
                  <Card className="h-full p-5 transition group-hover:border-primary/50">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-semibold group-hover:text-primary">
                        {practice.targetRole}
                      </p>
                      <Badge
                        tone={
                          practice.status === InterviewPracticeStatus.Failed
                            ? 'danger'
                            : practice.status === InterviewPracticeStatus.Ready
                              ? 'success'
                              : 'info'
                        }
                      >
                        {t(
                          `enums.InterviewPracticeStatus.${enumName(InterviewPracticeStatus, practice.status)}`,
                        )}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {t(`enums.InterviewLanguage.${enumName(InterviewLanguage, practice.language)}`)},{' '}
                      {formatRelative(practice.creationTime)}
                    </p>
                    {total > 0 && (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-muted">
                          <span>{t('interviews.progress', { answered, total })}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${(answered / total) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </Card>
                </Link>
              );
            })}
          </div>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={practices.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
      <CreatePracticeDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={(practice) => navigate(paths.interview(practice.id))}
      />
    </div>
  );
}
