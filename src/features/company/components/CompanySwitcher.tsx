import { Check, ChevronsUpDown, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/shared/config/paths';
import { CompanyRole } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { useCompanyStore } from '../companyStore';
import { useCompanyNames, useCurrentCompany } from '../queries';
import { companyLabel } from '../model/companyLabel';
import { CompanyLogo } from './CompanyLogo';

/** Switches between the personal workspace and the companies the user is a member of. */
export function CompanySwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const select = useCompanyStore((s) => s.select);
  const { membership, memberships } = useCurrentCompany();
  const names = useCompanyNames();

  if (!memberships.data?.length) return null;

  const choose = (tenantId: string | null) => {
    select(tenantId);
    onNavigate?.();
    navigate(tenantId ? paths.companyJobs : paths.home);
  };

  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface-2 px-3 py-2 text-left transition outline-none hover:border-border-strong focus-visible:ring-4 focus-visible:ring-primary-soft">
        {membership ? (
          <CompanyLogo
            tenantId={membership.tenantId}
            name={companyLabel(membership.tenantId, names[membership.tenantId])}
          />
        ) : (
          <span className="grid size-8 place-items-center rounded-lg bg-surface text-primary [&_svg]:size-4">
            <UserRound />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {membership
              ? companyLabel(membership.tenantId, names[membership.tenantId])
              : t('company.personal')}
          </span>
          <span className="block truncate text-xs text-muted">
            {membership
              ? t(`enums.CompanyRole.${enumName(CompanyRole, membership.role)}`)
              : t('company.personalHint')}
          </span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </MenuTrigger>
      <MenuContent align="start" className="w-64">
        <MenuItem icon={<UserRound />} onSelect={() => choose(null)}>
          <span className="flex-1">{t('company.personal')}</span>
          {!membership && <Check className="size-4 text-primary" />}
        </MenuItem>
        <MenuSeparator />
        <MenuLabel>{t('company.companies')}</MenuLabel>
        {memberships.data.map((item) => (
          <MenuItem
            key={item.tenantId}
            icon={
              <CompanyLogo
                tenantId={item.tenantId}
                name={companyLabel(item.tenantId, names[item.tenantId])}
                size="xs"
              />
            }
            onSelect={() => choose(item.tenantId)}
          >
            <span className="min-w-0 flex-1 truncate">
              {companyLabel(item.tenantId, names[item.tenantId])}
              <span className="ml-1.5 text-xs text-muted">
                {t(`enums.CompanyRole.${enumName(CompanyRole, item.role)}`)}
              </span>
            </span>
            {membership?.tenantId === item.tenantId && <Check className="size-4 text-primary" />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
