import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  Briefcase,
  BriefcaseBusiness,
  Building2,
  ChevronsUpDown,
  FileText,
  Gauge,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessagesSquare,
  Mic,
  NotebookPen,
  Search,
  Settings,
  UserRound,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router';
import {
  useCompanyPermissions,
  useCurrentUser,
  useCurrentUserName,
  useLogout,
  usePermissions,
} from '@/features/auth/queries';
import { EmailConfirmationBanner } from '@/features/auth/components/EmailConfirmationBanner';
import { CompanySwitcher } from '@/features/company/components/CompanySwitcher';
import { useCurrentCompany } from '@/features/company/queries';
import { paths } from '@/shared/config/paths';
import {
  CandidatePermissions,
  CareerAssistantPermissions,
  CareerNotePermissions,
  CompanyMembershipPermissions,
  IndividualProfilePermissions,
  InterviewPracticePermissions,
  JobApplicationPermissions,
  JobPermissions,
  PlatformPermissions,
  ResumeDocumentPermissions,
} from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { Avatar } from '@/shared/ui/Avatar';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { Brand } from '@/shared/ui/Brand';
import { LanguageSwitch, ThemeToggle } from '@/shared/ui/Preferences';

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition [&_svg]:size-[18px]',
    isActive
      ? 'bg-primary-soft text-primary before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-primary'
      : 'text-muted hover:bg-surface-2 hover:text-foreground',
  );

interface NavEntry {
  to: string;
  label: string;
  icon: ReactNode;
  visible: boolean;
  end?: boolean;
}

function NavGroup({
  title,
  items,
  onNavigate,
}: {
  title?: string;
  items: NavEntry[];
  onNavigate?: () => void;
}) {
  const visible = items.filter((item) => item.visible);
  if (!visible.length) return null;
  return (
    <div className="space-y-0.5">
      {title && <div className="px-3 pb-1.5 text-xs font-medium text-subtle">{title}</div>}
      {visible.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={navItemClass} onClick={onNavigate}>
          {item.icon} {item.label}
        </NavLink>
      ))}
    </div>
  );
}

function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const user = useCurrentUser();
  const name = useCurrentUserName();
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition outline-none hover:bg-surface-2 focus-visible:ring-4 focus-visible:ring-primary-soft">
        <Avatar name={name || '?'} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{user?.email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </MenuTrigger>
      <MenuContent align="start" className="w-60">
        <MenuLabel>{user?.userName}</MenuLabel>
        <MenuItem
          icon={<Settings />}
          onSelect={() => {
            onNavigate?.();
            navigate(paths.account);
          }}
        >
          {t('nav.account')}
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon={<LogOut />}
          tone="danger"
          onSelect={async () => {
            onNavigate?.();
            await logout();
            navigate(paths.login, { replace: true });
          }}
        >
          {t('nav.logout')}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const company = useCompanyPermissions();
  const { tenantId } = useCurrentCompany();

  const personal: NavEntry[] = [
    { to: paths.home, label: t('nav.dashboard'), icon: <LayoutDashboard />, visible: true, end: true },
    {
      to: paths.profile,
      label: t('nav.profile'),
      icon: <UserRound />,
      visible: has(IndividualProfilePermissions.Default),
    },
    {
      to: paths.resumes,
      label: t('nav.resumes'),
      icon: <FileText />,
      visible: has(ResumeDocumentPermissions.Default),
    },
    { to: paths.jobs, label: t('nav.jobs'), icon: <Briefcase />, visible: has(JobPermissions.Default) },
    {
      to: paths.applications,
      label: t('nav.applications'),
      icon: <KanbanSquare />,
      visible: has(JobApplicationPermissions.Default),
    },
  ];
  const preparation: NavEntry[] = [
    {
      to: paths.interviews,
      label: t('nav.interviews'),
      icon: <Mic />,
      visible: has(InterviewPracticePermissions.Default),
    },
    {
      to: paths.assistant,
      label: t('nav.assistant'),
      icon: <MessagesSquare />,
      visible: has(CareerAssistantPermissions.Ask),
    },
    {
      to: paths.notes,
      label: t('nav.notes'),
      icon: <NotebookPen />,
      visible: has(CareerNotePermissions.Default),
    },
  ];
  const platform: NavEntry[] = [
    { to: paths.admin, label: t('nav.platformOverview'), icon: <Gauge />, visible: true, end: true },
    { to: paths.adminCompanies, label: t('nav.platformCompanies'), icon: <Building2 />, visible: true },
    { to: paths.adminUsers, label: t('nav.platformUsers'), icon: <Users />, visible: true },
    { to: paths.adminJobs, label: t('nav.platformJobs'), icon: <BriefcaseBusiness />, visible: true },
    { to: paths.adminCandidates, label: t('nav.platformCandidates'), icon: <UsersRound />, visible: true },
  ];
  const companyLinks: NavEntry[] = tenantId
    ? [
        {
          to: paths.companyJobs,
          label: t('nav.companyJobs'),
          icon: <BriefcaseBusiness />,
          visible: company.has(JobPermissions.Default),
        },
        {
          to: paths.candidates,
          label: t('nav.candidates'),
          icon: <UsersRound />,
          visible: company.has(CandidatePermissions.Default),
        },
        {
          to: paths.talentSearch,
          label: t('nav.talentSearch'),
          icon: <Search />,
          visible: company.has(CandidatePermissions.Search),
        },
        {
          to: paths.companyMembers,
          label: t('nav.members'),
          icon: <Users />,
          visible: company.has(CompanyMembershipPermissions.Invite),
        },
      ]
    : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Brand onClick={onNavigate} />
      </div>
      <div className="px-3 pb-2">
        <CompanySwitcher onNavigate={onNavigate} />
      </div>
      <nav className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-3 py-3">
        {tenantId ? (
          <NavGroup title={t('nav.companyGroup')} items={companyLinks} onNavigate={onNavigate} />
        ) : (
          <>
            <NavGroup items={personal} onNavigate={onNavigate} />
            <NavGroup title={t('nav.preparationGroup')} items={preparation} onNavigate={onNavigate} />
            {has(PlatformPermissions.Default) && (
              <NavGroup title={t('nav.platformGroup')} items={platform} onNavigate={onNavigate} />
            )}
          </>
        )}
      </nav>
      <div className="space-y-2 border-t border-border p-3">
        <div className="flex items-center justify-end px-1">
          <LanguageSwitch />
          <ThemeToggle />
        </div>
        <UserMenu onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function AppShell() {
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:pl-68">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 border-r border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
        <Brand />
        <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DialogPrimitive.Trigger
            className="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-foreground"
            aria-label={t('nav.openMenu')}
          >
            <MenuIcon className="size-5" />
          </DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-fade-in" />
            <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[min(20rem,88vw)] border-r border-border bg-surface shadow-pop outline-none data-[state=open]:animate-slide-up">
              <DialogPrimitive.Title className="sr-only">{t('nav.openMenu')}</DialogPrimitive.Title>
              <DialogPrimitive.Description className="sr-only">CareerPilot</DialogPrimitive.Description>
              <DialogPrimitive.Close
                className="absolute top-4 right-3 grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"
                aria-label={t('common.close')}
              >
                <X className="size-4" />
              </DialogPrimitive.Close>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <EmailConfirmationBanner />
        <Outlet />
      </main>
    </div>
  );
}
