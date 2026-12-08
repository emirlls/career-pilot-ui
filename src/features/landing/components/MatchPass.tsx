import { Check, CircleDashed, Plane } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { ScoreDial } from '@/shared/ui/ScoreDial';

const SAMPLE_SCORE = 86;
/** The pass lands first, then the dial fills and the evidence ticks in, one line after another. */
const DIAL_DELAY_MS = 450;
const EVIDENCE_DELAY_MS = 650;
const EVIDENCE_STEP_MS = 140;

const EvidenceLine = ({
  icon,
  text,
  source,
  tone,
  order,
}: {
  icon: ReactNode;
  text: string;
  source: string;
  tone: 'proof' | 'gap';
  order: number;
}) => (
  <li
    className="flex animate-tick-in items-start gap-3"
    style={{ animationDelay: `${EVIDENCE_DELAY_MS + order * EVIDENCE_STEP_MS}ms` }}
  >
    <span
      className={cn(
        'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full [&_svg]:size-3.5',
        tone === 'proof' ? 'bg-success-soft text-success' : 'bg-accent-soft text-warning',
      )}
      aria-hidden="true"
    >
      {icon}
    </span>
    <span className="min-w-0 text-sm leading-snug">
      {text}
      <span className="mt-0.5 block text-xs text-subtle">{source}</span>
    </span>
  </li>
);

/**
 * The hero's product moment: a sample match drawn as a boarding pass, so the visitor sees what the app returns
 * (a score with the resume lines behind it) before signing up. All of its content is an example.
 */
export function MatchPass({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => setScore(SAMPLE_SCORE), DIAL_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className={cn('animate-rise', className)} style={{ animationDelay: '200ms' }}>
      <article
        aria-label={t('landing.pass.label')}
        className="relative w-full max-w-md animate-drift rounded-3xl border border-border bg-surface shadow-pop motion-reduce:animate-none"
      >
        <header className="flex items-start justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-primary">{t('landing.pass.label')}</p>
            <h3 className="mt-1.5 font-display text-lg leading-tight font-semibold sm:text-xl">
              {t('landing.pass.job')}
            </h3>
            <p className="mt-1 text-sm text-muted">{t('landing.pass.company')}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ScoreDial score={score} size="md" label={`${t('landing.pass.score')} ${SAMPLE_SCORE}`} />
            <span className="text-xs text-subtle">{t('landing.pass.score')}</span>
          </div>
        </header>

        {/* Perforation between the stub and the body, as on a boarding pass. */}
        <div className="relative h-px" aria-hidden="true">
          <span className="absolute -top-3 -left-3 size-6 rounded-full border border-border bg-background" />
          <span className="absolute -top-3 -right-3 size-6 rounded-full border border-border bg-background" />
          <span className="absolute inset-x-5 top-0 border-t border-dashed border-border-strong" />
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-subtle">{t('landing.pass.evidenceTitle')}</p>
          <ul className="mt-3 space-y-3">
            <EvidenceLine
              icon={<Check />}
              text={t('landing.pass.evidence1')}
              source={t('landing.pass.evidence1Source')}
              tone="proof"
              order={0}
            />
            <EvidenceLine
              icon={<Check />}
              text={t('landing.pass.evidence2')}
              source={t('landing.pass.evidence2Source')}
              tone="proof"
              order={1}
            />
            <EvidenceLine
              icon={<CircleDashed />}
              text={t('landing.pass.gap')}
              source={t('landing.pass.gapSource')}
              tone="gap"
              order={2}
            />
          </ul>
        </div>

        <footer className="flex items-center gap-3 rounded-b-3xl border-t border-border bg-surface-2 px-5 py-4 sm:px-6">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-white [&_svg]:size-4">
            <Plane />
          </span>
          <span className="min-w-0 text-sm">
            <span className="block text-xs text-subtle">{t('landing.pass.next')}</span>
            <span className="font-medium">{t('landing.pass.nextStep')}</span>
          </span>
        </footer>
      </article>
    </div>
  );
}
