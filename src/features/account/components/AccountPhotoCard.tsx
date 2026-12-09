import { Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, useCurrentUserName } from '@/features/auth/queries';
import { useRemoveMyPhoto, useSetMyPhoto } from '@/features/photos/queries';
import { useUserPhoto } from '@/shared/lib/photoVersions';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { PhotoPicker } from '@/shared/ui/PhotoPicker';

/** The signed-in user's own profile photo. */
export function AccountPhotoCard() {
  const { t } = useTranslation();
  const userId = useCurrentUser()?.id ?? '';
  const name = useCurrentUserName();
  const src = useUserPhoto(userId);
  const upload = useSetMyPhoto(userId);
  const remove = useRemoveMyPhoto(userId);

  return (
    <Card>
      <CardHeader icon={<Camera />} title={t('photos.myTitle')} description={t('photos.myDescription')} />
      <CardContent>
        <PhotoPicker
          name={name || '?'}
          src={src}
          busy={upload.isPending || remove.isPending}
          onUpload={(photo) => upload.mutateAsync(photo)}
          onRemove={() => remove.mutateAsync()}
        />
      </CardContent>
    </Card>
  );
}
