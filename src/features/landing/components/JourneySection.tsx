import { useTranslation } from 'react-i18next';
import { useInView } from '@/shared/hooks/useInView';
import { cn } from '@/shared/lib/cn';

const STOPS = [1, 2, 3, 4] as const;
const LINE_MS = 1100;

/**
 * The journey is a real sequence, so the stops are numbered. When the section scrolls into view the route is
 * drawn through them (vertically on phones) and each stop lights up as the line reaches it; the last one,
 * the destination, takes the runway accent.
 */
export function JourneySection() {
  const { t } = useTranslation();
  const { ref, inView } = useInView<HTMLOListElement>(0.3);

  return (
    <section id="journey" className="scroll-mt-20 border-y border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('landing.journey.title')}</h2>
          <p className="mt-4 text-muted sm:text-lg">{t('landing.journey.text')}</p>
        </div>

        <ol ref={ref} className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
          {/* The route: track and the drawn line, behind the markers. */}
          <span
            className="absolute top-5 bottom-5 left-5 w-px bg-border md:top-5 md:right-5 md:bottom-auto md:left-5 md:h-px md:w-auto"
            aria-hidden="true"
          >
            <span
              className={cn(
                'absolute inset-0 origin-top bg-primary transition-transform ease-[cubic-bezier(0.65,0,0.35,1)] md:origin-left',
                inView ? 'scale-100' : 'scale-y-0 md:scale-x-0 md:scale-y-100',
              )}
              style={{ transitionDuration: `${LINE_MS}ms` }}
            />
          </span>

          {STOPS.map((stop, index) => {
            const destination = stop === STOPS.length;
            const delay = `${(LINE_MS / STOPS.length) * (index + 0.6)}ms`;
            return (
              <li key={stop} className="relative grid grid-cols-[2.5rem_1fr] gap-4 md:block">
                <span
                  className={cn(
                    'relative z-10 grid size-10 place-items-center rounded-full border-2 font-display text-sm font-semibold transition-[background,border-color,color,box-shadow] duration-500',
                    inView
                      ? destination
                        ? 'border-accent bg-accent text-white shadow-[0_0_0_6px_var(--accent-soft)]'
                        : 'border-primary bg-surface text-primary'
                      : 'border-border-strong bg-surface text-subtle',
                  )}
                  style={{ transitionDelay: delay }}
                >
                  {stop}
                </span>
                <div
                  className={cn(
                    'transition-[opacity,transform] duration-700 md:mt-6',
                    inView ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                  )}
                  style={{ transitionDelay: delay }}
                >
                  <h3 className="font-display text-lg font-semibold">{t(`landing.journey.step${stop}`)}</h3>
                  <p className="mt-2 text-sm text-muted">{t(`landing.journey.step${stop}Text`)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
