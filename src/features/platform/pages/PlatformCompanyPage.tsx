import { ArrowLeft, Briefcase, Building2, Trash2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { CompanyRole } from '@/shared/domain/enums';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { PlatformJobRow } from '../components/PlatformJobRow';
import { useDeletePlatformCompany, usePlatformCompany } from '../queries';

export default function PlatformCompanyPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const detail = usePlatformCompany(id);
  const remove = useDeletePlatformCompany();
  useDocumentTitle(detail.data?.company.name ?? t('nav.platformCompanies'));

  if (detail.isPending) return <Skeleton className="h-96" />;
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;

  const { company, members, jobs } = detail.data;

  return (
    <div>
      <PageHeader
        eyebrow={
          <ButtonLink to={paths.adminCompanies} variant="link" className="text-muted">
            <ArrowLeft /> {t('nav.platformCompanies')}
          </ButtonLink>
        }
        title={company.name}
        description={t('platform.companies.summary', {
          date: formatDate(company.creationTime),
          members: company.activeMembers,
          jobs: company.jobs,
          candidates: company.candidates,
        })}
        actions={
          <>
            <ButtonLink variant="secondary" to={`${paths.adminCandidates}?tenantId=${company.id}`}>
              <Users /> {t('platform.companies.viewCandidates')}
            </ButtonLink>
            <Can permission={PlatformPermissions.Delete}>
              <Button
                variant="danger"
                loading={remove.isPending}
                onClick={async () => {
                  const ok = await confirm({
                    title: t('platform.companies.deleteTitle'),
                    description: t('platform.companies.deleteText'),
                    confirmLabel: t('common.delete'),
                    tone: 'danger',
                    requireText: company.name,
                    requireTextLabel: t('platform.typeToConfirm', { text: company.name }),
                  });
                  if (ok)
                    remove.mutate(company.id, {
                      onSuccess: () => navigate(paths.adminCompanies, { replace: true }),
                    });
                }}
              >
                <Trash2 /> {t('platform.companies.delete')}
              </Button>
            </Can>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon={<Users />} title={t('platform.companies.members')} />
          {members.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">{t('platform.companies.noMembers')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {members.map((member) => (
                <li key={member.userId}>
                  <ButtonLink
                    to={paths.adminUser(member.userId)}
                    variant="ghost"
                    className="h-auto w-full justify-start gap-3 rounded-none px-5 py-3 text-left font-normal"
                  >
                    <Avatar name={member.fullName ?? member.userName ?? '?'} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {member.fullName ?? member.userName ?? t('platform.unknownUser')}
                      </span>
                      <span className="block truncate text-xs text-muted">{member.email}</span>
                    </span>
                    <Badge tone={member.isActive ? 'primary' : 'outline'}>
                      {member.isActive
                        ? t(`enums.CompanyRole.${enumName(CompanyRole, member.role)}`)
                        : t('platform.companies.leftCompany')}
                    </Badge>
                  </ButtonLink>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader icon={<Briefcase />} title={t('platform.companies.latestJobs')} />
          {jobs.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={<Building2 />} title={t('platform.companies.noJobs')} className="py-8" />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {jobs.map((job) => (
                <PlatformJobRow key={job.id} job={job} />
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
