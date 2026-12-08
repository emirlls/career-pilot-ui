import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/shared/ui/Brand';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { ButtonLink } from '@/shared/ui/Button';
import { LANDING_SECTIONS } from '../model/sections';

/** Sticky bar: transparent over the hero, frosted once the page scrolls under it. */
export function LandingHeader() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-[background,border-color] duration-300',
        scrolled ? 'glass border-border' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Brand className="[&_span]:max-[380px]:hidden" />
        <nav aria-label={t('landing.nav.sections')} className="ml-6 hidden items-center gap-1 md:flex">
          {LANDING_SECTIONS.map((section) => (
            <a
              key={section}
              href={`#${section}`}
              className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              {t(`landing.nav.${section}`)}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LanguageSwitch className="max-sm:hidden" />
          <ThemeToggle />
          <ButtonLink to={paths.login} variant="ghost" size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
            {t('landing.signIn')}
          </ButtonLink>
          <ButtonLink to={paths.register} size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
            {t('landing.startShort')}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
