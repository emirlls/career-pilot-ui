import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';

/** The privacy notice's sections, in reading order. */
const SECTIONS = ['data', 'purposes', 'ai', 'sharing', 'retention', 'rights'] as const;

/**
 * The privacy notice in summary: what personal data CareerPilot processes, why, with whom it is shared, how long it
 * is kept and the user's rights. Offers to accept it while it is not accepted.
 */
export function PrivacyNoticeDialog({
  open,
  onOpenChange,
  onAccept,
  accepting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Present while the notice is not accepted. */
  onAccept?: () => void;
  accepting?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={t('account.privacyNotice.title')}
        description={t('account.privacyNotice.intro')}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {t('common.close')}
            </Button>
            {onAccept && (
              <Button loading={accepting} onClick={onAccept}>
                {t('account.privacyNotice.accept')}
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-5 text-sm leading-relaxed">
          {SECTIONS.map((section) => (
            <section key={section}>
              <h4 className="font-semibold text-foreground">{t(`account.privacyNotice.${section}.title`)}</h4>
              <p className="mt-1 text-muted">{t(`account.privacyNotice.${section}.text`)}</p>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
