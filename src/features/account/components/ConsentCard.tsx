import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ConsentType } from '@/shared/domain/enums';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Switch } from '@/shared/ui/Switch';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useAcceptConsent, useConsents, useWithdrawConsent } from '../queries';

/** Privacy notice and AI processing consents; the API rejects gated features while a consent is missing. */
export function ConsentCard() {
  const { t } = useTranslation();
  const consents = useConsents();
  const accept = useAcceptConsent();
  const withdraw = useWithdrawConsent();
  const busy = accept.isPending || withdraw.isPending;

  return (
    <Card>
      <CardHeader
        icon={<ShieldCheck />}
        title={t('account.consents.title')}
        description={t('account.consents.description')}
      />
      <CardContent className="space-y-5">
        {consents.isPending ? (
          <Skeleton className="h-24" />
        ) : consents.isError ? (
          <ErrorState error={consents.error} onRetry={() => consents.refetch()} />
        ) : (
          consents.data.map((consent) => {
            const name = enumName(ConsentType, consent.type);
            const outdated = !!consent.acceptedVersion && consent.acceptedVersion !== consent.currentVersion;
            return (
              <div key={consent.type} className="space-y-2">
                <Switch
                  checked={consent.isGranted}
                  disabled={busy}
                  onCheckedChange={(checked) =>
                    checked
                      ? accept.mutate({ type: consent.type, version: consent.currentVersion })
                      : withdraw.mutate(consent.type)
                  }
                  label={t(`account.consents.${name}.title`)}
                  description={t(`account.consents.${name}.text`)}
                />
                <div className="flex flex-wrap gap-2 text-xs text-muted">
                  <Badge tone="outline">
                    {t('account.consents.version', { version: consent.currentVersion })}
                  </Badge>
                  {consent.isGranted && consent.acceptedAt && (
                    <span>{t('account.consents.acceptedAt', { date: formatDate(consent.acceptedAt) })}</span>
                  )}
                  {outdated && <Badge tone="warning">{t('account.consents.outdated')}</Badge>}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
