import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api/errors';
import { PROFILE_NOT_FOUND, profileApi } from './api';
import type { IndividualProfile, ProfileBasics, ProfileDetails } from './types';

export const profileKeys = {
  mine: () => ['individual-profile', 'mine'] as const,
};

/** Resolves to null while the user has no profile yet, so the page can offer to create one. */
export const useMyProfile = () =>
  useQuery({
    queryKey: profileKeys.mine(),
    queryFn: async (): Promise<IndividualProfile | null> => {
      try {
        return await profileApi.getMine();
      } catch (error) {
        if (error instanceof ApiError && error.code === PROFILE_NOT_FOUND) return null;
        throw error;
      }
    },
  });

const useProfileSaved = () => {
  const queryClient = useQueryClient();
  return (profile: IndividualProfile) => {
    queryClient.setQueryData(profileKeys.mine(), profile);
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['my-account'] });
  };
};

export const useUpdateProfileBasics = () => {
  const onSaved = useProfileSaved();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ProfileBasics) => profileApi.updateBasics(input),
    onSuccess: onSaved,
    meta: { successMessage: t('profile.saved') },
  });
};

export const useUpdateProfileDetails = () => {
  const onSaved = useProfileSaved();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ProfileDetails) => profileApi.updateDetails(input),
    onSuccess: onSaved,
    meta: { successMessage: t('profile.saved') },
  });
};
