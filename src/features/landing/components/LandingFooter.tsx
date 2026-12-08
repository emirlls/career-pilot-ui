import { useTranslation } from 'react-i18next';
import { Brand } from '@/shared/ui/Brand';
import { LanguageSwitch } from '@/shared/ui/Preferences';

export function LandingFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <Brand compact />
          <p className="text-sm text-muted">{t('landing.footer')}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-subtle">
          <LanguageSwitch />
          <span>© {new Date().getFullYear()} CareerPilot</span>
        </div>
      </div>
    </footer>
  );
}
