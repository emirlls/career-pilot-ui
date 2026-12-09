import { Trash2, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { usePermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { InterviewLanguage, InterviewPracticeStatus } from '@/shared/domain/enums';
import { InterviewPracticePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Spinner } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { QuestionCard } from '../components/QuestionCard';
import { useDeletePractice, useInterviewPractice } from '../queries';
import { useFailureReason } from '@/shared/localization/useFailureReason';

export default function InterviewPage() {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const { practiceId = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const practice = useInterviewPractice(practiceId);
  const remove = useDeletePractice();
  const canManage = usePermissions().has(InterviewPracticePermissions.Manage);
  useDocumentTitle(practice.data?.targetRole ?? t('nav.interviews'));

  if (practice.isPending) return <Skeleton className="h-96" />;
  if (practice.isError) return <ErrorState error={practice.error} onRetry={() => practice.refetch()} />;
  const data = practice.data;

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.interviews, label: t('nav.interviews') }}
        title={data.targetRole}
        description={`${t(`enums.InterviewLanguage.${enumName(InterviewLanguage, data.language)}`)}, ${formatDateTime(data.creationTime)}`}
        actions={
          canManage && (
            <Button
              variant="danger-ghost"
              onClick={async () => {
                const ok = await confirm({
                  title: t('interviews.deleteTitle'),
                  description: t('interviews.deleteText'),
                  confirmLabel: t('common.delete'),
                  tone: 'danger',
                });
                if (ok)
                  remove.mutate(data.id, { onSuccess: () => navigate(paths.interviews, { replace: true }) });
              }}
            >
              <Trash2 /> {t('common.delete')}
            </Button>
          )
        }
      />
      {data.status === InterviewPracticeStatus.Preparing ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Spinner className="size-7 text-primary" />
            <p className="font-display text-xl font-semibold">{t('interviews.preparing')}</p>
            <p className="max-w-md text-sm text-muted">{t('interviews.preparingText')}</p>
          </CardContent>
        </Card>
      ) : data.status === InterviewPracticeStatus.Failed ? (
        <EmptyState
          icon={<TriangleAlert />}
          title={t('interviews.failed')}
          description={t('interviews.failedText', { reason: reason(data.failureCode) })}
        />
      ) : (
        <>
          <p className="max-w-2xl text-sm text-muted">{t('interviews.intro')}</p>
          <ol className="space-y-4">
            {[...data.questions]
              .sort((a, b) => a.order - b.order)
              .map((question) => (
                <li key={question.id}>
                  <QuestionCard practiceId={data.id} question={question} canAnswer={canManage} />
                </li>
              ))}
          </ol>
        </>
      )}
    </div>
  );
}
