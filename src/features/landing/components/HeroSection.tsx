import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { ButtonLink } from '@/shared/ui/Button';
import { MatchPass } from './MatchPass';

/** Opening view: the promise on the left, what the app actually returns on the right. */
export function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="relative isolate overflow-hidden">
      <div className="landing-horizon absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="chart-grid absolute inset-0 -z-10 [mask-image:radial-gradient(75%_65%_at_50%_30%,black,transparent)]"
        aria-hidden="true"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-20 sm:px-6 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-24 lg:pb-28">
        <div>
          <h1 className="animate-rise font-display text-[2.4rem] leading-[1.04] font-semibold sm:text-6xl lg:text-[4.1rem]">
            {t('landing.hero.title')}
          </h1>
          <p
            className="mt-6 max-w-xl animate-rise text-base text-muted sm:text-lg"
            style={{ animationDelay: '90ms' }}
          >
            {t('landing.hero.text')}
          </p>
          <div
            className="mt-9 flex animate-rise flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: '180ms' }}
          >
            <ButtonLink to={paths.register} size="lg">
              {t('landing.start')}
            </ButtonLink>
            <ButtonLink to={paths.login} size="lg" variant="outline">
              {t('landing.signIn')}
            </ButtonLink>
          </div>
          <p
            className="mt-6 flex animate-rise items-center gap-2 text-sm text-subtle"
            style={{ animationDelay: '260ms' }}
          >
            <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
            {t('landing.hero.note')}
          </p>
        </div>
        <MatchPass className="flex justify-center lg:justify-end" />
      </div>
    </section>
  );
}
