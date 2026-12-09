import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { bumpPhotoVersion, photoKeys } from '@/shared/lib/photoVersions';
import { photoApi } from './api';

/** Every avatar of the owner loads the photo again once it changed. */
const usePhotoMutation = <TInput>(
  mutationFn: (input: TInput) => Promise<unknown>,
  ownerKey: (input: TInput) => string,
  successMessage: string,
) =>
  useMutation({
    mutationFn,
    onSuccess: (_, input) => bumpPhotoVersion(ownerKey(input)),
    meta: { successMessage },
  });

export const useSetMyPhoto = (userId: string) => {
  const { t } = useTranslation();
  return usePhotoMutation(
    (photo: Blob) => photoApi.setMine(photo),
    () => photoKeys.user(userId),
    t('photos.uploaded'),
  );
};

export const useRemoveMyPhoto = (userId: string) => {
  const { t } = useTranslation();
  return usePhotoMutation(
    () => photoApi.removeMine(),
    () => photoKeys.user(userId),
    t('photos.removed'),
  );
};

export const useSetCompanyPhoto = (tenantId: string) => {
  const { t } = useTranslation();
  return usePhotoMutation(
    (photo: Blob) => photoApi.setCompany(tenantId, photo),
    () => photoKeys.company(tenantId),
    t('photos.uploaded'),
  );
};

export const useRemoveCompanyPhoto = (tenantId: string) => {
  const { t } = useTranslation();
  return usePhotoMutation(
    () => photoApi.removeCompany(tenantId),
    () => photoKeys.company(tenantId),
    t('photos.removed'),
  );
};

export const useRemoveUserPhotoAsAdmin = () => {
  const { t } = useTranslation();
  return usePhotoMutation(photoApi.removeUserAsAdmin, photoKeys.user, t('photos.removed'));
};

export const useRemoveCompanyPhotoAsAdmin = () => {
  const { t } = useTranslation();
  return usePhotoMutation(photoApi.removeCompanyAsAdmin, photoKeys.company, t('photos.removed'));
};
