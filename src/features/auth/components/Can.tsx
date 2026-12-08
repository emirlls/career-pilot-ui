import type { ReactNode } from 'react';
import type { PermissionName } from '@/shared/domain/permissions';
import { useCompanyPermissions, usePermissions } from '../queries';

interface CanProps {
  permission: PermissionName | PermissionName[];
  /** Company permissions are read inside the selected company. */
  scope?: 'personal' | 'company';
  when?: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}

/** Renders children only when the user holds every listed permission (and `when` holds). */
export function Can({ permission, scope = 'personal', when = true, children, fallback = null }: CanProps) {
  const personal = usePermissions();
  const company = useCompanyPermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  const granted = (scope === 'company' ? company : personal).hasAll(...required);
  return <>{when && granted ? children : fallback}</>;
}
