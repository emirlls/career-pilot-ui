import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MatchCriterion, MatchEvidenceSource, MatchOutcome } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { formatRatio } from '@/shared/lib/format';
import { Badge, type BadgeTone } from '@/shared/ui/Badge';
import { ScoreDial } from '@/shared/ui/ScoreDial';
import { isExplanationCode, outcomeTone } from '../model/outcome';
import type { MatchReport, RequirementMatch } from '../types';

function SkillGroup({ title, skills, tone }: { title: string; skills: string[]; tone: BadgeTone }) {
  if (!skills.length) return null;
  return (
    <div>
      <p className="mb-2 text-sm font-medium">
        {title} <span className="text-muted tabular">({skills.length})</span>
      </p>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <Badge key={skill} tone={tone} className="text-[13px]">
            {skill}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function RequirementRow({ item }: { item: RequirementMatch }) {
  const { t } = useTranslation();
  const explanation = isExplanationCode(item.explanation)
    ? t(`matches.explanations.${item.explanation}`)
    : item.explanation;

  return (
    <li className="grid gap-2 py-4 sm:grid-cols-[minmax(0,14rem)_1fr]">
      <div className="min-w-0">
        <p className="text-xs text-muted">
          {t(`enums.MatchCriterion.${enumName(MatchCriterion, item.criterion)}`)}
        </p>
        <p className="font-medium break-words">{item.requirement}</p>
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={outcomeTone[item.outcome]}>
            {t(`enums.MatchOutcome.${enumName(MatchOutcome, item.outcome)}`)}
          </Badge>
          <span className="text-sm">{explanation}</span>
        </div>
        {item.candidateValue && (
          <p className="text-sm text-muted">{t('matches.candidateValue', { value: item.candidateValue })}</p>
        )}
        {item.evidence && (
          <p className="border-l-2 border-border-strong pl-2.5 text-xs text-muted italic">
            “{item.evidence}”
            {item.evidenceSource != null && (
              <span className="not-italic">
                {' '}
                (
                {item.evidenceLabel ??
                  t(`enums.MatchEvidenceSource.${enumName(MatchEvidenceSource, item.evidenceSource)}`)}
                {item.confidence != null && `, ${formatRatio(item.confidence)}`})
              </span>
            )}
          </p>
        )}
        <p className="text-xs text-subtle tabular">
          {t('matches.weightCredit', { weight: item.weight, credit: Math.round(item.credit * 100) / 100 })}
        </p>
      </div>
    </li>
  );
}

/**
 * A resume–job match with its reasons. The score is decision support: every requirement shows its outcome, the
 * explanation and the resume evidence, and requirements the resume could not be compared on are listed apart.
 */
export function MatchReportView({ report }: { report: MatchReport }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <ScoreDial
          score={report.overallMatch}
          size="lg"
          label={t('matches.scoreLabel', { score: report.overallMatch ?? '–' })}
        />
        <div className="space-y-2">
          <p className="font-display text-2xl font-semibold">
            {report.overallMatch == null
              ? t('matches.noScore')
              : t('matches.scoreTitle', { score: report.overallMatch })}
          </p>
          <p className="text-sm text-muted">
            {t('matches.coverage', { value: formatRatio(report.coverage) })}
            {report.semanticMatchingUsed && <> {t('matches.semanticUsed')}</>}
          </p>
          <p className="flex max-w-xl items-start gap-2 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            {t('matches.decisionSupport')}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <SkillGroup title={t('matches.groups.matched')} skills={report.matchedSkills} tone="success" />
        <SkillGroup title={t('matches.groups.semantic')} skills={report.semanticSkills} tone="primary" />
        <SkillGroup title={t('matches.groups.related')} skills={report.relatedSkills} tone="info" />
        <SkillGroup title={t('matches.groups.missing')} skills={report.missingSkills} tone="danger" />
        <SkillGroup title={t('matches.groups.unknown')} skills={report.unknownRequirements} tone="neutral" />
      </div>

      <section>
        <h3 className="font-display text-lg font-semibold">{t('matches.requirements')}</h3>
        <ul className="divide-y divide-border">
          {report.requirements.map((item, index) => (
            <RequirementRow key={`${item.criterion}-${item.requirement}-${index}`} item={item} />
          ))}
        </ul>
      </section>

      <details className="rounded-xl border border-border bg-surface-2/50 px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">{t('matches.howScored')}</summary>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-muted sm:grid-cols-3">
          {Object.entries(report.scoring).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-3">
              <dt>{t(`matches.scoring.${key as keyof MatchReport['scoring']}`)}</dt>
              <dd className="font-medium text-foreground tabular">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-subtle">
          {t('matches.scoringVersion', { version: report.scoringVersion })}
        </p>
      </details>
    </div>
  );
}
