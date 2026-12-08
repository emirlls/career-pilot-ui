import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { tokenManager } from '@/shared/auth/tokenManager';
import type { ConsentType } from '@/shared/domain/enums';
import { myAccountApi } from './api';

export const myAccountKeys = {
  onboarding: () => ['my-account', 'onboarding'] as const,
  consents: () => ['my-account', 'consents'] as const,
};

export const useOnboarding = () =>
  useQuery({ queryKey: myAccountKeys.onboarding(), queryFn: myAccountApi.getOnboarding });

export const useConsents = () =>
  useQuery({ queryKey: myAccountKeys.consents(), queryFn: myAccountApi.getConsents });

/** Consents gate features (resume upload, AI work), so the dashboard and onboarding refresh with them. */
const useConsentRefresh = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['my-account'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export const useAcceptConsent = () => {
  const refresh = useConsentRefresh();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ type, version }: { type: ConsentType; version: string }) =>
      myAccountApi.acceptConsent(type, version),
    onSuccess: refresh,
    meta: { successMessage: t('account.consents.accepted') },
  });
};

export const useWithdrawConsent = () => {
  const refresh = useConsentRefresh();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (type: ConsentType) => myAccountApi.withdrawConsent(type),
    onSuccess: refresh,
    meta: { successMessage: t('account.consents.withdrawn') },
  });
};

/** Both end the account's sign-in on the server, so the session ends here too. */
const useEndSession = () => {
  const queryClient = useQueryClient();
  return async () => {
    await tokenManager.signOut();
    queryClient.clear();
  };
};

export const useDeactivateAccount = () => {
  const endSession = useEndSession();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: myAccountApi.deactivate,
    onSuccess: endSession,
    meta: { successMessage: t('account.danger.deactivated') },
  });
};

export const useDeletePersonalData = () => {
  const endSession = useEndSession();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: myAccountApi.deletePersonalData,
    onSuccess: endSession,
    meta: { successMessage: t('account.danger.deleted') },
  });
};
