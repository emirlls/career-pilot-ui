import {
  Briefcase,
  BriefcaseBusiness,
  Building2,
  FileText,
  Gauge,
  KanbanSquare,
  LayoutDashboard,
  MessagesSquare,
  Mic,
  NotebookPen,
  Radar,
  Search,
  Settings,
  UserRound,
  Users,
  UsersRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useCompanyPermissions, usePermissions } from '@/features/auth/queries';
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

export interface NavEntry {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  /** Shown as a tab in the phone's bottom bar. */
  mobile?: boolean;
}

export interface NavSection {
  key: string;
  title?: string;
  items: NavEntry[];
}

const visibleOnly = (entries: (NavEntry & { visible: boolean })[]): NavEntry[] =>
  entries.filter((entry) => entry.visible).map(({ visible: _visible, ...entry }) => entry);

/**
 * The navigation the signed-in user may see, in display order: the company's pages when a company is selected,
 * otherwise the personal pages (and platform administration for the host admin), then the user's own account in
 * either case. The sidebar, the mobile tab bar and the drawer all read this one definition.
 */
export function useNavigation(): NavSection[] {
  const { t } = useTranslation();
  const { has } = usePermissions();
  const company = useCompanyPermissions();
  const { tenantId } = useCurrentCompany();
  const account: NavSection = {
    key: 'account',
    items: [{ to: paths.account, label: t('nav.account'), icon: <Settings /> }],
  };

  if (tenantId) {
    const companySections: NavSection[] = [
      {
        key: 'company',
        title: t('nav.companyGroup'),
        items: visibleOnly([
          {
            to: paths.companyJobs,
            label: t('nav.companyJobs'),
            icon: <BriefcaseBusiness />,
            visible: company.has(JobPermissions.Default),
            mobile: true,
          },
          {
            to: paths.candidates,
            label: t('nav.candidates'),
            icon: <UsersRound />,
            visible: company.has(CandidatePermissions.Default),
            mobile: true,
          },
          {
            to: paths.talentSearch,
            label: t('nav.talentSearch'),
            icon: <Search />,
            visible: company.has(CandidatePermissions.Search),
            mobile: true,
          },
          {
            to: paths.companyMembers,
            label: t('nav.members'),
            icon: <Users />,
            visible: company.has(CompanyMembershipPermissions.Invite),
            mobile: true,
          },
        ]),
      },
    ];
    return [...companySections.filter((section) => section.items.length > 0), account];
  }

  const sections: NavSection[] = [
    {
      key: 'personal',
      items: visibleOnly([
        {
          to: paths.home,
          label: t('nav.dashboard'),
          icon: <LayoutDashboard />,
          visible: true,
          end: true,
          mobile: true,
        },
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
        {
          to: paths.jobs,
          label: t('nav.jobs'),
          icon: <Briefcase />,
          visible: has(JobPermissions.Default),
          mobile: true,
        },
        {
          to: paths.openings,
          label: t('nav.openings'),
          icon: <Radar />,
          visible: has(JobPermissions.Default),
        },
        {
          to: paths.applications,
          label: t('nav.applications'),
          icon: <KanbanSquare />,
          visible: has(JobApplicationPermissions.Default),
          mobile: true,
        },
      ]),
    },
    {
      key: 'preparation',
      title: t('nav.preparationGroup'),
      items: visibleOnly([
        {
          to: paths.interviews,
          label: t('nav.interviews'),
          icon: <Mic />,
          visible: has(InterviewPracticePermissions.Default),
          mobile: true,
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
      ]),
    },
  ];

  if (has(PlatformPermissions.Default)) {
    sections.push({
      key: 'platform',
      title: t('nav.platformGroup'),
      items: [
        { to: paths.admin, label: t('nav.platformOverview'), icon: <Gauge />, end: true },
        { to: paths.adminCompanies, label: t('nav.platformCompanies'), icon: <Building2 /> },
        { to: paths.adminUsers, label: t('nav.platformUsers'), icon: <Users /> },
        { to: paths.adminJobs, label: t('nav.platformJobs'), icon: <BriefcaseBusiness /> },
        { to: paths.adminCandidates, label: t('nav.platformCandidates'), icon: <UsersRound /> },
      ],
    });
  }

  return [...sections.filter((section) => section.items.length > 0), account];
}
