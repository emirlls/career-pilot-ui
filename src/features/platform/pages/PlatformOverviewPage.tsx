import { Briefcase, Building2, FileText, KanbanSquare, UserCheck, Users, UsersRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Card } from '@/shared/ui/Card';
import { StatTile } from '@/shared/ui/StatTile';
import { ErrorState, PageHeader, SectionTitle, Skeleton } from '@/shared/ui/States';
import { usePlatformOverview } from '../queries';

const number = new Intl.NumberFormat('tr-TR');

export default function PlatformOverviewPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.platformOverview'));
  const overview = usePlatformOverview();

  const sections = [
    {
      to: paths.adminCompanies,
      icon: <Building2 />,
      title: t('nav.platformCompanies'),
      text: t('platform.overview.companiesText'),
    },
    {
      to: paths.adminUsers,
      icon: <Users />,
      title: t('nav.platformUsers'),
      text: t('platform.overview.usersText'),
    },
    {
      to: paths.adminJobs,
      icon: <Briefcase />,
      title: t('nav.platformJobs'),
      text: t('platform.overview.jobsText'),
    },
    {
      to: paths.adminCandidates,
      icon: <UsersRound />,
      title: t('nav.platformCandidates'),
      text: t('platform.overview.candidatesText'),
    },
  ];

  return (
    <div>
      <PageHeader title={t('platform.overview.title')} description={t('platform.overview.subtitle')} />

      {overview.isPending ? (
        <Skeleton className="h-64" />
      ) : overview.isError ? (
        <ErrorState error={overview.error} onRetry={() => overview.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            label={t('platform.overview.users')}
            value={number.format(overview.data.users)}
            hint={t('platform.overview.newInMonth', { count: overview.data.newUsers })}
            icon={<Users />}
          />
          <StatTile
            label={t('platform.overview.activeUsers')}
            value={number.format(overview.data.activeUsers)}
            hint={t('platform.overview.blocked', { count: overview.data.users - overview.data.activeUsers })}
            icon={<UserCheck />}
            tone="success"
          />
          <StatTile
            label={t('platform.overview.companies')}
            value={number.format(overview.data.companies)}
            hint={t('platform.overview.newInMonth', { count: overview.data.newCompanies })}
            icon={<Building2 />}
          />
          <StatTile
            label={t('platform.overview.companyJobs')}
            value={number.format(overview.data.companyJobs)}
            hint={t('platform.overview.published', { count: overview.data.publishedJobs })}
            icon={<Briefcase />}
          />
          <StatTile
            label={t('platform.overview.candidates')}
            value={number.format(overview.data.candidates)}
            icon={<UsersRound />}
          />
          <StatTile
            label={t('platform.overview.resumes')}
            value={number.format(overview.data.resumeDocuments)}
            icon={<FileText />}
          />
          <StatTile
            label={t('platform.overview.applications')}
            value={number.format(overview.data.jobApplications)}
            icon={<KanbanSquare />}
          />
          <StatTile
            label={t('platform.overview.personalJobs')}
            value={number.format(overview.data.personalJobs)}
            icon={<Briefcase />}
          />
        </div>
      )}

      <div className="mt-8">
        <SectionTitle>{t('platform.overview.manage')}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {sections.map((section) => (
            <Link key={section.to} to={section.to} className="group">
              <Card className="flex h-full items-start gap-3 p-5 transition group-hover:border-primary/40">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5">
                  {section.icon}
                </div>
                <div>
                  <p className="font-semibold group-hover:text-primary">{section.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{section.text}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
