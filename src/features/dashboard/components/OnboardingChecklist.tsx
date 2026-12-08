import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Onboarding } from '@/features/account/types';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';

/** The three first steps, in the order the API expects them; numbered because they are a sequence. */
export function OnboardingChecklist({ onboarding }: { onboarding: Onboarding }) {
  const { t } = useTranslation();
  const steps = [
    { key: 'privacy', done: onboarding.privacyNoticeAccepted, to: paths.account },
    { key: 'profile', done: onboarding.hasProfile, to: paths.profile },
    { key: 'resume', done: onboarding.resumeCount > 0, to: paths.resumes },
  ] as const;

  return (
    <Card className="border-primary/25">
      <CardHeader
        title={t('dashboard.onboarding.title')}
        description={t('dashboard.onboarding.description')}
      />
      <CardContent>
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.key}>
              <Link
                to={step.to}
                className={cn(
                  'flex h-full items-start gap-3 rounded-xl border p-4 transition',
                  step.done
                    ? 'border-border bg-surface-2/60'
                    : 'border-border-strong hover:border-primary hover:bg-primary-soft',
                )}
              >
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold',
                    step.done ? 'bg-success text-white' : 'bg-primary-soft text-primary',
                  )}
                >
                  {step.done ? <Check className="size-4" /> : index + 1}
                </span>
                <span>
                  <span className={cn('block font-medium', step.done && 'text-muted line-through')}>
                    {t(`dashboard.onboarding.${step.key}.title`)}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {t(`dashboard.onboarding.${step.key}.text`)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
