import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import { MyAccountPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '@/shared/ui/States';
import { AccountPhotoCard } from '../components/AccountPhotoCard';
import { AccountProfileCard } from '../components/AccountProfileCard';
import { ChangePasswordCard } from '../components/ChangePasswordCard';
import { ConsentCard } from '../components/ConsentCard';
import { DangerZoneCard } from '../components/DangerZoneCard';

export default function AccountPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('account.title'));
  const { has } = usePermissions();

  return (
    <div>
      <PageHeader icon={<Settings />} title={t('account.title')} description={t('account.subtitle')} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <AccountProfileCard />
          {has(MyAccountPermissions.Default) && <ConsentCard />}
        </div>
        <div className="space-y-6">
          <AccountPhotoCard />
          <ChangePasswordCard />
          {has(MyAccountPermissions.Manage) && <DangerZoneCard />}
        </div>
      </div>
    </div>
  );
}
