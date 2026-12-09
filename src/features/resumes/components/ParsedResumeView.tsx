import { Award, BriefcaseBusiness, GraduationCap, Languages, MapPin, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ParsedResume } from '@/shared/domain/resume';
import { cn } from '@/shared/lib/cn';
import { formatRatio } from '@/shared/lib/format';
import { Spinner } from '@/shared/ui/Spinner';
import { Tooltip } from '@/shared/ui/Tooltip';

const period = (start: string | null, end: string | null, current: boolean, presentLabel: string) =>
  [start, current ? presentLabel : end].filter(Boolean).join(' – ');

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 font-display text-lg font-semibold [&_svg]:size-4.5 [&_svg]:text-primary">
        {icon} {title}
      </h3>
      {children}
    </section>
  );
}

/** Evidence is the resume text the model based a value on; it is shown so the user can check every claim. */
function Evidence({ text }: { text: string | null }) {
  const { t } = useTranslation();
  if (!text) return null;
  return (
    <p className="mt-1.5 border-l-2 border-border-strong pl-2.5 text-xs text-muted italic">
      <span className="not-italic">{t('resumes.evidence')}: </span>“{text}”
    </p>
  );
}

/** Shown in place of experiences and education while the second stage of the analysis still reads them. */
function HistoryPending() {
  const { t } = useTranslation();
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <Spinner className="size-4 text-primary" /> {t('resumes.historyPending')}
    </p>
  );
}

/**
 * Read-only view of an AI resume analysis with the evidence behind each value. With `historyPending`, experiences
 * and education are still being read and show a progress line instead of being empty.
 */
export function ParsedResumeView({
  result,
  historyPending = false,
}: {
  result: ParsedResume;
  historyPending?: boolean;
}) {
  const { t } = useTranslation();
  const present = t('common.present');

  return (
    <div className="space-y-8">
      <div>
        <p className="font-display text-2xl font-semibold">{result.fullName ?? t('resumes.noName')}</p>
        {result.headline && <p className="mt-0.5 text-muted">{result.headline}</p>}
        {result.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-3.5" /> {result.location}
          </p>
        )}
        {result.summary && <p className="mt-4 max-w-3xl leading-relaxed">{result.summary}</p>}
      </div>

      <Section icon={<Sparkles />} title={t('resumes.skills', { count: result.skills.length })}>
        {result.skills.length === 0 ? (
          <p className="text-sm text-muted">{t('resumes.noneFound')}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {result.skills.map((skill) => (
              <Tooltip
                key={skill.name}
                content={
                  <span className="block space-y-1">
                    <span className="block">
                      {skill.category}, {t('resumes.confidence', { value: formatRatio(skill.confidence) })}
                    </span>
                    {skill.evidence && <span className="block opacity-80">“{skill.evidence}”</span>}
                  </span>
                }
              >
                <button
                  type="button"
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-sm transition hover:border-primary',
                    skill.confidence >= 0.7
                      ? 'border-border bg-surface'
                      : 'border-dashed border-border-strong text-muted',
                  )}
                >
                  {skill.name}
                </button>
              </Tooltip>
            ))}
          </div>
        )}
        <p className="text-xs text-muted">{t('resumes.skillsHint')}</p>
      </Section>

      <Section icon={<BriefcaseBusiness />} title={t('profile.details.experiences')}>
        {historyPending ? (
          <HistoryPending />
        ) : result.experiences.length === 0 ? (
          <p className="text-sm text-muted">{t('resumes.noneFound')}</p>
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-5">
            {result.experiences.map((item, index) => (
              <li key={index} className="relative">
                <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-primary bg-surface" />
                <p className="font-medium">
                  {[item.title, item.company].filter(Boolean).join(', ') || t('common.untitled')}
                </p>
                <p className="text-sm text-muted">
                  {period(item.startDate, item.endDate, item.isCurrent, present)}
                </p>
                {item.description && <p className="mt-1.5 text-sm leading-relaxed">{item.description}</p>}
                {item.skills.length > 0 && (
                  <p className="mt-1.5 text-xs text-muted">{item.skills.join(', ')}</p>
                )}
                <Evidence text={item.evidence} />
              </li>
            ))}
          </ol>
        )}
      </Section>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section icon={<GraduationCap />} title={t('profile.details.education')}>
          {historyPending ? (
            <HistoryPending />
          ) : result.education.length === 0 ? (
            <p className="text-sm text-muted">{t('resumes.noneFound')}</p>
          ) : (
            <ul className="space-y-4">
              {result.education.map((item, index) => (
                <li key={index}>
                  <p className="font-medium">{item.institution ?? t('common.untitled')}</p>
                  <p className="text-sm text-muted">
                    {[item.degree, item.field].filter(Boolean).join(', ')}
                    {(item.startDate || item.endDate) &&
                      ` (${period(item.startDate, item.endDate, false, present)})`}
                  </p>
                  <Evidence text={item.evidence} />
                </li>
              ))}
            </ul>
          )}
        </Section>
        <div className="space-y-8">
          <Section icon={<Languages />} title={t('profile.details.languages')}>
            {result.languages.length === 0 ? (
              <p className="text-sm text-muted">{t('resumes.noneFound')}</p>
            ) : (
              <ul className="space-y-2">
                {result.languages.map((item) => (
                  <li key={item.name}>
                    <span className="font-medium">{item.name}</span>
                    {item.level && <span className="text-muted">, {item.level}</span>}
                    <Evidence text={item.evidence} />
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <Section icon={<Award />} title={t('profile.details.certifications')}>
            {result.certifications.length === 0 ? (
              <p className="text-sm text-muted">{t('resumes.noneFound')}</p>
            ) : (
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {result.certifications.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
