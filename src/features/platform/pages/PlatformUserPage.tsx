import { Building2, Download, FileText, ImageOff, KanbanSquare, Lock, Trash2, Unlock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCurrentUser } from '@/features/auth/queries';
import { useRemoveUserPhotoAsAdmin } from '@/features/photos/queries';
import { paths } from '@/shared/config/paths';
import { ApplicationStage, CompanyRole } from '@/shared/domain/enums';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { usePhotoShown } from '@/shared/hooks/usePhotoShown';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { formatFileSize } from '@/shared/lib/format';
import { useUserPhoto } from '@/shared/lib/photoVersions';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { displayName } from '../model/user';
import {
  useDeletePlatformUser,
  useDownloadPlatformResume,
  usePlatformUser,
  useSetPlatformUserActivation,
} from '../queries';

export default function PlatformUserPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const currentUser = useCurrentUser();
  const detail = usePlatformUser(id);
  const activation = useSetPlatformUserActivation();
  const remove = useDeletePlatformUser();
  const download = useDownloadPlatformResume();
  const removePhoto = useRemoveUserPhotoAsAdmin();
  const photo = useUserPhoto(id);
  const [hasPhoto, onPhotoShown] = usePhotoShown(photo);
  useDocumentTitle(detail.data ? displayName(detail.data.user) : t('nav.platformUsers'));

  if (detail.isPending) return <Skeleton className="h-96" />;
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;

  const { user, memberships, resumes, applications, personalJobs } = detail.data;
  const isSelf = currentUser?.id === user.id;

  return (
    <div>
      <PageHeader
        hero
        back={{ to: paths.adminUsers, label: t('nav.platformUsers') }}
        icon={
          <Avatar
            name={displayName(user)}
            src={photo}
            size="lg"
            className="size-12 rounded-2xl"
            onPhotoShown={onPhotoShown}
          />
        }
        title={displayName(user)}
        description={t('platform.users.summary', {
          email: user.email ?? user.userName,
          date: formatDate(user.creationTime),
        })}
        actions={
          !isSelf && (
            <>
              {hasPhoto && (
                <Can permission={PlatformPermissions.Manage}>
                  <Button
                    variant="secondary"
                    loading={removePhoto.isPending}
                    onClick={async () => {
                      const ok = await confirm({
                        title: t('photos.removeConfirm'),
                        description: t('photos.removeText'),
                        confirmLabel: t('photos.remove'),
                        tone: 'danger',
                      });
                      if (ok) removePhoto.mutate(user.id);
                    }}
                  >
                    {!removePhoto.isPending && <ImageOff />} {t('photos.removePhoto')}
                  </Button>
                </Can>
              )}
              <Can permission={PlatformPermissions.Manage}>
                <Button
                  variant="secondary"
                  loading={activation.isPending}
                  onClick={async () => {
                    const ok =
                      !user.isActive ||
                      (await confirm({
                        title: t('platform.users.blockTitle'),
                        description: t('platform.users.blockText', { name: displayName(user) }),
                        confirmLabel: t('platform.users.block'),
                        tone: 'danger',
                      }));
                    if (ok) activation.mutate({ id: user.id, isActive: !user.isActive });
                  }}
                >
                  {user.isActive ? <Lock /> : <Unlock />}{' '}
                  {user.isActive ? t('platform.users.block') : t('platform.users.unblock')}
                </Button>
              </Can>
              <Can permission={PlatformPermissions.Delete}>
                <Button
                  variant="danger"
                  loading={remove.isPending}
                  onClick={async () => {
                    const ok = await confirm({
                      title: t('platform.users.deleteTitle'),
                      description: t('platform.users.deleteText'),
                      confirmLabel: t('common.delete'),
                      tone: 'danger',
                      requireText: user.userName,
                      requireTextLabel: t('platform.typeToConfirm', { text: user.userName }),
                    });
                    if (ok)
                      remove.mutate(user.id, {
                        onSuccess: () => navigate(paths.adminUsers, { replace: true }),
                      });
                  }}
                >
                  <Trash2 /> {t('platform.users.delete')}
                </Button>
              </Can>
            </>
          )
        }
      >
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={user.isActive ? 'success' : 'danger'}>
            {user.isActive ? t('platform.users.active') : t('platform.users.blocked')}
          </Badge>
          <Badge tone={user.emailConfirmed ? 'primary' : 'warning'}>
            {user.emailConfirmed ? t('platform.users.confirmed') : t('platform.users.unconfirmed')}
          </Badge>
          <Badge tone="outline">{t('platform.users.personalJobs', { count: personalJobs })}</Badge>
        </div>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader icon={<Building2 />} title={t('platform.users.companies')} />
          {memberships.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">{t('platform.users.noCompanies')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {memberships.map((membership) => (
                <li key={membership.tenantId}>
                  <ButtonLink
                    to={paths.adminCompany(membership.tenantId)}
                    variant="ghost"
                    className="h-auto w-full justify-between rounded-none px-5 py-3 font-normal"
                  >
                    <span className="truncate font-medium text-foreground">
                      {membership.companyName ?? t('platform.deletedCompany')}
                    </span>
                    <Badge tone="primary">
                      {t(`enums.CompanyRole.${enumName(CompanyRole, membership.role)}`)}
                    </Badge>
                  </ButtonLink>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader icon={<FileText />} title={t('platform.users.resumes')} />
          {resumes.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">{t('platform.users.noResumes')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {resumes.map((resume) => (
                <li key={resume.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{resume.fileName}</p>
                    <p className="text-xs text-muted">
                      {formatFileSize(resume.sizeInBytes)}, {formatDate(resume.uploadedAt)}
                    </p>
                  </div>
                  {resume.isDefault && <Badge tone="primary">{t('platform.users.defaultResume')}</Badge>}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t('platform.download')}
                    loading={download.isPending && download.variables?.id === resume.id}
                    onClick={() => download.mutate(resume)}
                  >
                    <Download />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader icon={<KanbanSquare />} title={t('platform.users.applications')} />
          {applications.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">{t('platform.users.noApplications')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {applications.map((application) => (
                <li key={application.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{application.position}</p>
                    <p className="truncate text-sm text-muted">{application.companyName}</p>
                  </div>
                  <Badge tone="outline">
                    {t(`enums.ApplicationStage.${enumName(ApplicationStage, application.stage)}`)}
                  </Badge>
                  <p className="w-28 text-right text-xs text-subtle">
                    {formatDate(application.appliedAt ?? application.creationTime)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
