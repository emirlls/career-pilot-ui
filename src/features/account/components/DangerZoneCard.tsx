import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { DELETION_CONFIRMATION } from '../api';
import { useDeactivateAccount, useDeletePersonalData } from '../queries';

export function DangerZoneCard() {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const deactivate = useDeactivateAccount();
  const erase = useDeletePersonalData();
  const leave = () => navigate(paths.login, { replace: true });

  return (
    <Card className="border-danger/30">
      <CardHeader
        icon={<TriangleAlert />}
        title={t('account.danger.title')}
        description={t('account.danger.description')}
      />
      <CardContent className="divide-y divide-border">
        <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{t('account.danger.deactivateTitle')}</p>
            <p className="text-sm text-muted">{t('account.danger.deactivateText')}</p>
          </div>
          <Button
            variant="outline"
            loading={deactivate.isPending}
            onClick={async () => {
              const ok = await confirm({
                title: t('account.danger.deactivateTitle'),
                description: t('account.danger.deactivateConfirm'),
                confirmLabel: t('account.danger.deactivate'),
                tone: 'danger',
              });
              if (ok) deactivate.mutate(undefined, { onSuccess: leave });
            }}
          >
            {t('account.danger.deactivate')}
          </Button>
        </div>
        <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{t('account.danger.deleteTitle')}</p>
            <p className="text-sm text-muted">{t('account.danger.deleteText')}</p>
          </div>
          <Button
            variant="danger"
            loading={erase.isPending}
            onClick={async () => {
              const ok = await confirm({
                title: t('account.danger.deleteTitle'),
                description: t('account.danger.deleteConfirm'),
                confirmLabel: t('account.danger.delete'),
                tone: 'danger',
                requireText: DELETION_CONFIRMATION,
                requireTextLabel: t('account.danger.typeToConfirm', { word: DELETION_CONFIRMATION }),
              });
              if (ok) erase.mutate(undefined, { onSuccess: leave });
            }}
          >
            {t('account.danger.delete')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
