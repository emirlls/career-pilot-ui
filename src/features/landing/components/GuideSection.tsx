import { Info } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Segmented } from '@/shared/ui/Segmented';
import { GUIDE_AUDIENCES, GUIDE_STEPS, type GuideAudience } from '../model/guide';

function GuideStepItem({
  number,
  title,
  text,
  where,
}: {
  number: number;
  title: string;
  text: string;
  where: string;
}) {
  return (
    <li className="grid grid-cols-[2.25rem_1fr] gap-4">
      <span className="grid size-9 place-items-center rounded-full border-2 border-primary font-display text-sm font-semibold text-primary">
        {number}
      </span>
      <div>
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted">{text}</p>
        <p className="mt-2 text-xs font-medium text-primary">{where}</p>
      </div>
    </li>
  );
}

/**
 * A short user guide: what to do, in order, and where in the app to do it. Job seekers and companies use the
 * product differently, so each gets its own steps behind a switch.
 */
export function GuideSection() {
  const { t } = useTranslation();
  const [audience, setAudience] = useState<GuideAudience>('seekers');

  return (
    <section id="guide" className="scroll-mt-20 border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('landing.guide.title')}</h2>
            <p className="mt-4 text-muted sm:text-lg">{t('landing.guide.text')}</p>
          </div>
          <Segmented
            ariaLabel={t('landing.guide.audience')}
            value={audience}
            onChange={setAudience}
            options={GUIDE_AUDIENCES.map((value) => ({ value, label: t(`landing.guide.${value}.label`) }))}
            className="self-start md:self-auto"
          />
        </div>

        <ol key={audience} className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {audience === 'seekers'
            ? GUIDE_STEPS.seekers.map((step, index) => (
                <GuideStepItem
                  key={step}
                  number={index + 1}
                  title={t(`landing.guide.seekers.${step}.title`)}
                  text={t(`landing.guide.seekers.${step}.text`)}
                  where={t(`landing.guide.seekers.${step}.where`)}
                />
              ))
            : GUIDE_STEPS.companies.map((step, index) => (
                <GuideStepItem
                  key={step}
                  number={index + 1}
                  title={t(`landing.guide.companies.${step}.title`)}
                  text={t(`landing.guide.companies.${step}.text`)}
                  where={t(`landing.guide.companies.${step}.where`)}
                />
              ))}
        </ol>

        <p className="mt-12 flex max-w-3xl items-start gap-2.5 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          {t('landing.guide.note')}
        </p>
      </div>
    </section>
  );
}
