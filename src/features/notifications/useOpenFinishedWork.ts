import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useCompanyStore } from '@/features/company/companyStore';
import { notificationTarget, type NotificationSubject } from './model/notificationTarget';

/** Opens the page of finished work, selecting its company (or the personal workspace) first when needed. */
export const useOpenFinishedWork = () => {
  const navigate = useNavigate();
  const currentTenantId = useCompanyStore((s) => s.tenantId);
  const select = useCompanyStore((s) => s.select);
  return useCallback(
    (work: NotificationSubject) => {
      const target = notificationTarget(work);
      if (!target.path) return;
      if (target.tenantId !== currentTenantId) select(target.tenantId);
      navigate(target.path);
    },
    [currentTenantId, navigate, select],
  );
};
