import { FileText, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { ButtonLink } from '@/shared/ui/Button';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { BasicsCard } from '../components/BasicsCard';
import { DetailsCard } from '../components/DetailsCard';
import { useMyProfile } from '../queries';

export default function ProfilePage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.profile'));
  const profile = useMyProfile();

  return (
    <div>
      <PageHeader
        icon={<UserRound />}
        title={t('profile.title')}
        description={t('profile.subtitle')}
        actions={
          <ButtonLink to={paths.resumes} variant="secondary">
            <FileText /> {t('profile.fillFromResume')}
          </ButtonLink>
        }
      />
      {profile.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-96" />
        </div>
      ) : profile.isError ? (
        <ErrorState error={profile.error} onRetry={() => profile.refetch()} />
      ) : (
        <div className="space-y-6">
          <BasicsCard profile={profile.data} />
          {profile.data ? (
            <DetailsCard profile={profile.data} />
          ) : (
            <p className="rounded-2xl border border-dashed border-border-strong px-5 py-4 text-sm text-muted">
              {t('profile.detailsAfterCreate')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
