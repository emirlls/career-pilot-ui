import { BookOpen, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { CONSENT_QUERY_PARAM, CONSENTS_SECTION_ID } from '@/shared/config/paths';
import { ConsentType } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Switch } from '@/shared/ui/Switch';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useAcceptConsent, useConsents, useWithdrawConsent } from '../queries';
import { PrivacyNoticeDialog } from './PrivacyNoticeDialog';

/**
 * Scrolls to the card when a refused request linked here (`#consents`) and returns the consent it named, to
 * highlight until the user gives it.
 */
function useLinkedConsent(loaded: boolean) {
  const { hash, search } = useLocation();
  const linked = hash === `#${CONSENTS_SECTION_ID}`;

  useEffect(() => {
    if (!linked || !loaded) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById(CONSENTS_SECTION_ID)
      ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }, [linked, loaded]);

  return linked ? new URLSearchParams(search).get(CONSENT_QUERY_PARAM) : null;
}

/** Privacy notice and AI processing consents; the API rejects gated features while a consent is missing. */
export function ConsentCard() {
  const { t } = useTranslation();
  const consents = useConsents();
  const accept = useAcceptConsent();
  const withdraw = useWithdrawConsent();
  const busy = accept.isPending || withdraw.isPending;
  const linkedConsent = useLinkedConsent(consents.isSuccess);
  const [readingNotice, setReadingNotice] = useState(false);
  const privacyNotice = consents.data?.find((c) => c.type === ConsentType.PrivacyNotice);

  return (
    <Card id={CONSENTS_SECTION_ID} className="scroll-mt-6">
      <CardHeader
        icon={<ShieldCheck />}
        title={t('account.consents.title')}
        description={t('account.consents.description')}
      />
      <CardContent className="space-y-1">
        {consents.isPending ? (
          <Skeleton className="h-24" />
        ) : consents.isError ? (
          <ErrorState error={consents.error} onRetry={() => consents.refetch()} />
        ) : (
          consents.data.map((consent) => {
            const name = enumName(ConsentType, consent.type);
            const outdated = !!consent.acceptedVersion && consent.acceptedVersion !== consent.currentVersion;
            const needed = name === linkedConsent && !consent.isGranted;
            return (
              <div
                key={consent.type}
                className={cn(
                  '-mx-3 space-y-2 rounded-xl p-3 transition-colors duration-300',
                  needed && 'bg-primary-soft ring-2 ring-primary/40',
                )}
              >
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
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  {consent.type === ConsentType.PrivacyNotice && (
                    <Button
                      variant="link"
                      size="sm"
                      className="text-xs"
                      onClick={() => setReadingNotice(true)}
                    >
                      <BookOpen /> {t('account.privacyNotice.read')}
                    </Button>
                  )}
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
      <PrivacyNoticeDialog
        open={readingNotice}
        onOpenChange={setReadingNotice}
        accepting={accept.isPending}
        onAccept={
          privacyNotice && !privacyNotice.isGranted
            ? () =>
                accept.mutate(
                  { type: privacyNotice.type, version: privacyNotice.currentVersion },
                  { onSuccess: () => setReadingNotice(false) },
                )
            : undefined
        }
      />
    </Card>
  );
}
