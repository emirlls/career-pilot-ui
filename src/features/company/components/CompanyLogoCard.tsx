import { ImageIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRemoveCompanyPhoto, useSetCompanyPhoto } from '@/features/photos/queries';
import { useCompanyPhoto } from '@/shared/lib/photoVersions';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { PhotoPicker } from '@/shared/ui/PhotoPicker';

/** The selected company's logo; the API lets only its owners change it, so only they see this card. */
export function CompanyLogoCard({ tenantId, name }: { tenantId: string; name: string }) {
  const { t } = useTranslation();
  const src = useCompanyPhoto(tenantId);
  const upload = useSetCompanyPhoto(tenantId);
  const remove = useRemoveCompanyPhoto(tenantId);

  return (
    <Card>
      <CardHeader
        icon={<ImageIcon />}
        title={t('photos.logoTitle')}
        description={t('photos.logoDescription')}
      />
      <CardContent>
        <PhotoPicker
          name={name}
          src={src}
          avatarClassName="rounded-2xl"
          busy={upload.isPending || remove.isPending}
          onUpload={(photo) => upload.mutateAsync(photo)}
          onRemove={() => remove.mutateAsync()}
        />
      </CardContent>
    </Card>
  );
}
