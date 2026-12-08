import {
  Bot,
  BriefcaseBusiness,
  FileSearch,
  GitCompareArrows,
  KanbanSquare,
  ListChecks,
  MessagesSquare,
  ScanSearch,
  UsersRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

const SEEKER_FEATURES = [
  { key: 'resume', icon: <FileSearch /> },
  { key: 'match', icon: <GitCompareArrows /> },
  { key: 'applications', icon: <ListChecks /> },
  { key: 'interviews', icon: <MessagesSquare /> },
  { key: 'assistant', icon: <Bot /> },
] as const;

const COMPANY_FEATURES = [
  { key: 'jobs', icon: <BriefcaseBusiness /> },
  { key: 'pipeline', icon: <KanbanSquare /> },
  { key: 'search', icon: <ScanSearch /> },
  { key: 'team', icon: <UsersRound /> },
] as const;

interface FeatureItem {
  key: string;
  icon: ReactNode;
  label: string;
}

const FeatureList = ({ items, inverse }: { items: FeatureItem[]; inverse?: boolean }) => (
  <ul className="mt-8 space-y-4">
    {items.map((item) => (
      <li key={item.key} className="flex items-start gap-3.5">
        <span
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-4',
            inverse ? 'bg-white/10 text-accent' : 'bg-primary-soft text-primary',
          )}
          aria-hidden="true"
        >
          {item.icon}
        </span>
        <span className="pt-1.5">{item.label}</span>
      </li>
    ))}
  </ul>
);

/**
 * Two audiences, two different surfaces: the job seeker's side sits on the page, the company side on the ink
 * panel, so the split reads at a glance instead of as two identical cards.
 */
export function AudienceSection() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:py-28">
      <div id="seekers" className="scroll-mt-24 rounded-3xl border border-border bg-surface p-7 sm:p-10">
        <h2 className="font-display text-3xl font-semibold">{t('landing.seekers.title')}</h2>
        <p className="mt-3 text-muted">{t('landing.seekers.text')}</p>
        <FeatureList
          items={SEEKER_FEATURES.map((f) => ({ ...f, label: t(`landing.seekers.items.${f.key}`) }))}
        />
      </div>
      <div
        id="companies"
        className="scroll-mt-24 rounded-3xl bg-foreground p-7 text-background sm:p-10 dark:bg-surface-3 dark:text-foreground"
      >
        <h2 className="font-display text-3xl font-semibold">{t('landing.companies.title')}</h2>
        <p className="mt-3 text-background/75 dark:text-muted">{t('landing.companies.text')}</p>
        <FeatureList
          items={COMPANY_FEATURES.map((f) => ({ ...f, label: t(`landing.companies.items.${f.key}`) }))}
          inverse
        />
      </div>
    </section>
  );
}
