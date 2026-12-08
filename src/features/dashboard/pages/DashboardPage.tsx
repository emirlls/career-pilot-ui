import { BellRing, Briefcase, FileText, KanbanSquare, Mic, NotebookPen, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCurrentUserName } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { ApplicationStage, JobMatchStatus, ResumeParseStatus } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { formatDate, formatRelative } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ScoreDial } from '@/shared/ui/ScoreDial';
import { StatTile } from '@/shared/ui/StatTile';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { ApplicationRoute } from '../components/ApplicationRoute';
import { OnboardingChecklist } from '../components/OnboardingChecklist';
import { useDashboard } from '../queries';

export default function DashboardPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.dashboard'));
  const name = useCurrentUserName();
  const dashboard = useDashboard();

  if (dashboard.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-44" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }
  if (dashboard.isError) return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />;

  const data = dashboard.data;
  const stageLabel = (stage: ApplicationStage) =>
    t(`enums.ApplicationStage.${enumName(ApplicationStage, stage)}`);

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-[1.5rem] border border-border bg-surface px-6 py-7 shadow-card sm:px-8 sm:py-9">
        <div className="landing-horizon absolute inset-0 -z-10" aria-hidden="true" />
        <div
          className="chart-grid absolute inset-0 -z-10 [mask-image:radial-gradient(70%_90%_at_85%_10%,black,transparent)]"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-[1.85rem] leading-tight font-semibold sm:text-[2.5rem]">
              {t('dashboard.greeting', { name })}
            </h1>
            <p className="mt-1.5 text-muted">
              {t('dashboard.subtitle', { count: data.applications.active })}
            </p>
            {data.pendingAiTaskCount > 0 && (
              <Badge tone="primary" className="mt-4 rounded-xl py-1 whitespace-normal">
                <Sparkles className="animate-pulse" />{' '}
                {t('dashboard.pendingAi', { count: data.pendingAiTaskCount })}
              </Badge>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <ButtonLink to={paths.jobs}>
              <Briefcase /> {t('dashboard.goToJobs')}
            </ButtonLink>
            <ButtonLink to={paths.resumes} variant="secondary">
              <FileText /> {t('dashboard.uploadResume')}
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          label={t('dashboard.activeApplications')}
          value={data.applications.active}
          hint={t('dashboard.allApplications', { count: data.applications.total })}
          icon={<KanbanSquare />}
        />
        <StatTile label={t('nav.jobs')} value={data.personalJobCount} icon={<Briefcase />} />
        <StatTile label={t('nav.notes')} value={data.careerNoteCount} icon={<NotebookPen />} />
        <StatTile
          label={t('dashboard.interviewAnswers')}
          value={`${data.interviews.answeredQuestionCount}/${data.interviews.questionCount}`}
          hint={t('dashboard.interviewHint', { count: data.interviews.practiceCount })}
          icon={<Mic />}
        />
      </div>

      {!data.onboarding.isCompleted && <OnboardingChecklist onboarding={data.onboarding} />}

      <Card>
        <CardHeader title={t('dashboard.routeTitle')} description={t('dashboard.routeDescription')} />
        <CardContent>
          <ApplicationRoute counts={data.applications.byStage} total={data.applications.total} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              icon={<BellRing />}
              title={t('dashboard.followUps')}
              description={t('dashboard.followUpsHint')}
            />
            <CardContent>
              {data.applications.upcomingFollowUps.length === 0 ? (
                <p className="text-sm text-muted">{t('dashboard.noFollowUps')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {data.applications.upcomingFollowUps.map((item) => (
                    <li key={item.jobApplicationId} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.position}</p>
                        <p className="truncate text-sm text-muted">
                          {item.companyName}, {stageLabel(item.stage)}
                        </p>
                      </div>
                      <Badge tone={item.isOverdue ? 'danger' : 'info'}>
                        {item.isOverdue
                          ? t('dashboard.overdue', { date: formatDate(item.followUpAt) })
                          : formatDate(item.followUpAt)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title={t('dashboard.recentChanges')} />
            <CardContent>
              {data.applications.recentStageChanges.length === 0 ? (
                <p className="text-sm text-muted">{t('dashboard.noChanges')}</p>
              ) : (
                <ol className="relative space-y-4 border-l border-border pl-5">
                  {data.applications.recentStageChanges.map((change) => (
                    <li key={`${change.jobApplicationId}-${change.changedAt}`} className="relative">
                      <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-primary bg-surface" />
                      <p className="text-sm">
                        <span className="font-medium">{change.position}</span>{' '}
                        <span className="text-muted">({change.companyName})</span>
                      </p>
                      <p className="text-sm text-muted">
                        {t('dashboard.movedTo', { stage: stageLabel(change.stage) })},{' '}
                        {formatRelative(change.changedAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t('dashboard.recentMatches')} />
            <CardContent>
              {data.recentMatches.length === 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted">{t('dashboard.noMatches')}</p>
                  <ButtonLink to={paths.jobs} variant="secondary" size="sm">
                    <Briefcase /> {t('dashboard.goToJobs')}
                  </ButtonLink>
                </div>
              ) : (
                <ul className="space-y-1">
                  {data.recentMatches.map((match) => (
                    <li key={match.jobMatchId}>
                      <Link
                        to={paths.match(match.jobMatchId)}
                        className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-surface-2"
                      >
                        <ScoreDial
                          score={match.status === JobMatchStatus.Completed ? match.overallScore : null}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {match.jobTitle ?? t('common.untitled')}
                          </p>
                          <p className="text-xs text-muted">
                            {t(`enums.JobMatchStatus.${enumName(JobMatchStatus, match.status)}`)},{' '}
                            {formatRelative(match.creationTime)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader icon={<FileText />} title={t('dashboard.resume')} />
            <CardContent>
              {data.resumes.defaultResumeDocumentId ? (
                <Link to={paths.resume(data.resumes.defaultResumeDocumentId)} className="group block">
                  <p className="truncate font-medium group-hover:text-primary">
                    {data.resumes.defaultFileName}
                  </p>
                  <p
                    className={cn(
                      'mt-1 text-sm',
                      data.resumes.defaultHasApprovedParse ? 'text-success' : 'text-muted',
                    )}
                  >
                    {data.resumes.defaultHasApprovedParse
                      ? t('dashboard.resumeApproved')
                      : data.resumes.defaultParseStatus != null
                        ? t(
                            `enums.ResumeParseStatus.${enumName(ResumeParseStatus, data.resumes.defaultParseStatus)}`,
                          )
                        : t('dashboard.resumeNotAnalysed')}
                  </p>
                </Link>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted">{t('dashboard.noResume')}</p>
                  <ButtonLink to={paths.resumes} size="sm">
                    {t('dashboard.uploadResume')}
                  </ButtonLink>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
