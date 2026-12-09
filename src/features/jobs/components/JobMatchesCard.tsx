import { Info, Target, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { isMatchRunning, useCreateMatch, useJobMatches } from '@/features/matches/queries';
import type { MatchSource } from '@/features/matches/types';
import { useResumes } from '@/features/resumes/queries';
import { paths } from '@/shared/config/paths';
import { JobMatchStatus } from '@/shared/domain/enums';
import { JobMatchPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Select } from '@/shared/ui/Form';
import { ScoreDial } from '@/shared/ui/ScoreDial';
import { Skeleton } from '@/shared/ui/States';

/**
 * Runs the resume–job match and lists earlier runs; matching needs a resume with an approved analysis. On an opening
 * the API scores a resume once per set of requirements, so asking again shows the stored score.
 */
export function JobMatchesCard({
  jobId,
  matchable,
  source = 'personal',
}: {
  jobId: string;
  matchable: boolean;
  source?: MatchSource;
}) {
  const { t } = useTranslation();
  const matches = useJobMatches(jobId);
  const resumes = useResumes();
  const create = useCreateMatch(source);
  const [chosenResumeId, setResumeId] = useState('');
  const [reusedId, setReusedId] = useState<string | null>(null);
  const text = (key: 'cardTitle' | 'cardText' | 'run' | 'needsRequirements') =>
    source === 'opening' ? t(`matches.opening.${key}`) : t(`matches.${key}`);
  const preferred = resumes.data?.items.find((r) => r.isDefault) ?? resumes.data?.items[0];
  const resumeId = chosenResumeId || preferred?.id || '';

  const running = matches.data?.items.some((m) => isMatchRunning(m.status));

  return (
    <Card>
      <CardHeader icon={<Target />} title={text('cardTitle')} description={text('cardText')} />
      <CardContent className="space-y-4">
        <Can permission={JobMatchPermissions.Create}>
          {!matchable ? (
            <p className="flex items-start gap-2 text-sm text-warning">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {text('needsRequirements')}
            </p>
          ) : resumes.data?.items.length === 0 ? (
            <p className="text-sm text-muted">{t('matches.needsResume')}</p>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <Field className="flex-1" label={t('matches.resume')}>
                <Select value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
                  {resumes.data?.items.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.fileName}
                      {resume.isDefault ? ` (${t('resumes.default')})` : ''}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button
                loading={create.isPending}
                disabled={!resumeId || running}
                onClick={() =>
                  create.mutate(
                    { jobId, resumeDocumentId: resumeId },
                    {
                      onSuccess: (match) =>
                        setReusedId(matches.data?.items.some((m) => m.id === match.id) ? match.id : null),
                    },
                  )
                }
              >
                {text('run')}
              </Button>
            </div>
          )}
          {reusedId && (
            <p className="flex items-start gap-2 text-sm text-muted">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" /> {t('matches.opening.reused')}
            </p>
          )}
        </Can>

        {matches.isPending ? (
          <Skeleton className="h-16" />
        ) : !matches.data?.items.length ? (
          <p className="text-sm text-muted">{t('matches.none')}</p>
        ) : (
          <ul className="-mx-2 space-y-1">
            {matches.data.items.map((match) => (
              <li key={match.id}>
                <Link
                  to={paths.match(match.id, source)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl p-2 transition hover:bg-surface-2',
                    match.id === reusedId && 'bg-surface-2',
                  )}
                >
                  <ScoreDial
                    score={match.status === JobMatchStatus.Completed ? match.overallScore : null}
                    size="sm"
                  />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">
                      {t(`enums.JobMatchStatus.${enumName(JobMatchStatus, match.status)}`)}
                    </p>
                    <p className="text-muted">{formatRelative(match.creationTime)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
