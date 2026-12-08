import { ChevronDown, CircleHelp, MapPin, Quote } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { MatchReportView } from '@/features/matches/components/MatchReportView';
import { paths } from '@/shared/config/paths';
import { CandidateResumeAvailability, CandidateStatus, TalentTextSearchMode } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { enumName } from '@/shared/lib/enums';
import { formatRatio } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ScoreDial } from '@/shared/ui/ScoreDial';
import { isUncertaintyCode } from '../model/search';
import type { TalentSearchItem } from '../types';

/**
 * One ranked candidate. The rank orders who to read first; it is not a hiring decision, so the card leads with the
 * reasons (matched requirements, text evidence, what could not be checked) and links to the full candidate.
 */
export function TalentResultCard({
  item,
  rank,
  action,
}: {
  item: TalentSearchItem;
  rank: number;
  action?: ReactNode;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const match = item.match;

  return (
    <Card className="p-5 transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-pop">
      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-1">
          <ScoreDial
            score={match?.overallMatch ?? null}
            size="sm"
            label={t('matches.scoreLabel', { score: match?.overallMatch ?? '–' })}
          />
          <span className="text-xs text-subtle tabular">#{rank}</span>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                to={paths.candidate(item.candidateId)}
                className="font-display text-lg font-semibold hover:text-primary"
              >
                {item.fullName}
              </Link>
              {item.headline && <p className="text-sm text-muted">{item.headline}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {item.status === CandidateStatus.Archived && (
                <Badge>{t('enums.CandidateStatus.Archived')}</Badge>
              )}
              {item.resumeAvailability !== CandidateResumeAvailability.Approved && (
                <Badge tone="warning">
                  {t(
                    `enums.CandidateResumeAvailability.${enumName(CandidateResumeAvailability, item.resumeAvailability)}`,
                  )}
                </Badge>
              )}
              {action}
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            {item.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {item.location}
              </span>
            )}
            {match && <span>{t('matches.coverage', { value: formatRatio(match.coverage) })}</span>}
            {item.tags.length > 0 && <span>{item.tags.join(', ')}</span>}
          </div>

          {match && match.matchedSkills.length + match.missingSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {match.matchedSkills.slice(0, 6).map((skill) => (
                <Badge key={`m-${skill}`} tone="success">
                  {skill}
                </Badge>
              ))}
              {match.missingSkills.slice(0, 4).map((skill) => (
                <Badge key={`x-${skill}`} tone="danger">
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          {item.textRelevance && item.textRelevance.mode !== TalentTextSearchMode.None && (
            <div
              className={cn(
                'rounded-xl border px-3 py-2 text-sm',
                item.textRelevance.isRelevant
                  ? 'border-primary/30 bg-primary-soft/40'
                  : 'border-border text-muted',
              )}
            >
              <p className="flex items-center gap-1.5 font-medium">
                <Quote className="size-3.5" />
                {item.textRelevance.isRelevant
                  ? t('talent.search.textRelevant')
                  : t('talent.search.textNotRelevant')}
                <span className="font-normal text-muted">
                  (
                  {t(`enums.TalentTextSearchMode.${enumName(TalentTextSearchMode, item.textRelevance.mode)}`)}
                  )
                </span>
              </p>
              {item.textRelevance.evidence && (
                <p className="mt-1 text-muted">
                  {item.textRelevance.evidenceLabel && (
                    <span className="font-medium">{item.textRelevance.evidenceLabel}: </span>
                  )}
                  {item.textRelevance.evidence}
                </p>
              )}
            </div>
          )}

          {item.uncertainties.length > 0 && (
            <ul className="space-y-1 text-sm text-muted">
              {item.uncertainties.map((code) => (
                <li key={code} className="flex items-start gap-1.5">
                  <CircleHelp className="mt-0.5 size-3.5 shrink-0 text-warning" />
                  {isUncertaintyCode(code) ? t(`talent.uncertainties.${code}`) : code}
                </li>
              ))}
            </ul>
          )}

          {match && (
            <Button
              variant="link"
              size="sm"
              className="px-0"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
            >
              <ChevronDown className={cn('transition', open && 'rotate-180')} />
              {open ? t('talent.search.hideReasons') : t('talent.search.showReasons')}
            </Button>
          )}
          {open && match && (
            <div className="border-t border-border pt-5">
              <MatchReportView report={match} />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
