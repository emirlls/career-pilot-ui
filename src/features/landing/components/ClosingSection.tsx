import { useTranslation } from 'react-i18next';
import { CareerRoute } from '@/shared/ui/CareerRoute';
import { paths } from '@/shared/config/paths';
import { useInView } from '@/shared/hooks/useInView';
import { ButtonLink } from '@/shared/ui/Button';

/** Last call to action, beside the route chart; the chart mounts (and so draws itself) once it is on screen. */
export function ClosingSection() {
  const { t } = useTranslation();
  const { ref, inView } = useInView<HTMLDivElement>(0.35);

  return (
    <section className="px-4 pb-20 sm:px-6 lg:pb-28">
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-12 lg:grid-cols-2">
        <div
          className="chart-grid absolute inset-0 [mask-image:radial-gradient(60%_80%_at_80%_50%,black,transparent)]"
          aria-hidden="true"
        />
        <div className="relative">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('landing.closing.title')}</h2>
          <p className="mt-4 max-w-md text-muted">{t('landing.closing.text')}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={paths.register} size="lg">
              {t('landing.start')}
            </ButtonLink>
            <ButtonLink to={paths.login} size="lg" variant="ghost">
              {t('landing.signIn')}
            </ButtonLink>
          </div>
        </div>
        <div ref={ref} className="relative flex min-h-44 justify-center lg:justify-end">
          {inView && <CareerRoute />}
        </div>
      </div>
    </section>
  );
}
