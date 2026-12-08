import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { applicationConfigurationQuery, useIsAuthenticated } from '@/features/auth/queries';
import { companyApi } from './api';
import { useCompanyStore } from './companyStore';
import type { CompanyInvitationCreateInput } from './types';

export const companyKeys = {
  memberships: () => ['company', 'memberships'] as const,
};

export const useMyMemberships = () => {
  const authenticated = useIsAuthenticated();
  return useQuery({
    queryKey: companyKeys.memberships(),
    queryFn: companyApi.getMyMemberships,
    enabled: authenticated,
  });
};

/**
 * The selected company, kept only while the user is still a member: a revoked membership drops the selection
 * instead of leaving pages that would only answer 403.
 */
export const useCurrentCompany = () => {
  const tenantId = useCompanyStore((s) => s.tenantId);
  const select = useCompanyStore((s) => s.select);
  const memberships = useMyMemberships();
  const membership = memberships.data?.find((m) => m.tenantId === tenantId) ?? null;

  useEffect(() => {
    if (tenantId && memberships.data && !membership) select(null);
  }, [tenantId, memberships.data, membership, select]);

  return { tenantId: membership ? tenantId : null, membership, memberships };
};

/**
 * Company names by tenant id. Members cannot list tenants, but the application configuration read inside a company
 * carries its name (currentTenant.name); the same query also feeds that company's permissions.
 */
export const useCompanyNames = () => {
  const { data: memberships } = useMyMemberships();
  return useQueries({
    queries: (memberships ?? []).map((m) => applicationConfigurationQuery(true, m.tenantId)),
    combine: (results) =>
      Object.fromEntries(
        (memberships ?? []).map((m, i) => [m.tenantId, results[i]?.data?.currentTenant?.name ?? null]),
      ) as Record<string, string | null>,
  });
};

/** The selected company's id for company requests; the company guard renders company pages only with one. */
export const useTenantId = () => {
  const tenantId = useCompanyStore((s) => s.tenantId);
  if (!tenantId) throw new Error('Company pages need a selected company (RequireCompany).');
  return tenantId;
};

export const useInviteMember = () => {
  const tenantId = useTenantId();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: CompanyInvitationCreateInput) => companyApi.invite(tenantId, input),
    meta: { successMessage: t('company.members.invited') },
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  const select = useCompanyStore((s) => s.select);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (token: string) => companyApi.accept(token),
    onSuccess: async (membership) => {
      await queryClient.invalidateQueries({ queryKey: companyKeys.memberships() });
      select(membership.tenantId);
    },
    meta: { successMessage: t('company.join.joined') },
  });
};

export const useRevokeInvitation = () => {
  const tenantId = useTenantId();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => companyApi.revokeInvitation(tenantId, id),
    meta: { successMessage: t('company.members.revokedMessage') },
  });
};
