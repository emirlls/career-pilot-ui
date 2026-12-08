import { Cpu, FileCheck2, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const PROMISES = [
  { key: 'local', icon: <Cpu /> },
  { key: 'consent', icon: <FileCheck2 /> },
  { key: 'erase', icon: <Trash2 /> },
] as const;

/** What happens to a resume, stated as three plain promises the product keeps. */
export function PrivacySection() {
  const { t } = useTranslation();

  return (
    <section id="privacy" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:py-24">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t('landing.privacy.title')}</h2>
        <dl className="grid gap-8 sm:grid-cols-3">
          {PROMISES.map((promise) => (
            <div key={promise.key}>
              <dt className="flex items-center gap-2.5 font-display text-lg font-semibold">
                <span className="text-success [&_svg]:size-5" aria-hidden="true">
                  {promise.icon}
                </span>
                {t(`landing.privacy.${promise.key}`)}
              </dt>
              <dd className="mt-2 text-sm text-muted">{t(`landing.privacy.${promise.key}Text`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
