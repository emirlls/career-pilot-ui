import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import {
  CandidatePermissions,
  CareerAssistantPermissions,
  CareerNotePermissions,
  CompanyMembershipPermissions,
  IndividualProfilePermissions,
  InterviewPracticePermissions,
  JobApplicationPermissions,
  JobMatchPermissions,
  JobPermissions,
  MyAccountPermissions,
  PlatformPermissions,
  ResumeDocumentPermissions,
} from '@/shared/domain/permissions';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { RootLayout } from '../layouts/RootLayout';
import { NotFoundPage, RouteErrorPage } from '../pages/StatusPages';
import {
  GuestOnly,
  RequireAuth,
  RequireCompany,
  RequireCompanyPermission,
  RequirePermission,
} from './guards';

/** Code-split page: each route downloads its own chunk on first visit. */
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Page = lazy(load);
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: '/welcome', element: page(() => import('@/features/landing/pages/LandingPage')) },
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: page(() => import('@/features/auth/pages/LoginPage')) },
              { path: '/register', element: page(() => import('@/features/auth/pages/RegisterPage')) },
              {
                path: '/forgot-password',
                element: page(() => import('@/features/auth/pages/ForgotPasswordPage')),
              },
              {
                path: '/reset-password',
                element: page(() => import('@/features/auth/pages/ResetPasswordPage')),
              },
            ],
          },
        ],
      },
      {
        // Opened from the emailed link, signed in or not.
        element: <AuthLayout />,
        children: [
          { path: '/confirm-email', element: page(() => import('@/features/auth/pages/ConfirmEmailPage')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              {
                index: true,
                element: (
                  <RequirePermission permission={MyAccountPermissions.Default}>
                    {page(() => import('@/features/dashboard/pages/DashboardPage'))}
                  </RequirePermission>
                ),
              },
              { path: '/account', element: page(() => import('@/features/account/pages/AccountPage')) },
              {
                path: '/profile',
                element: (
                  <RequirePermission permission={IndividualProfilePermissions.Default}>
                    {page(() => import('@/features/profile/pages/ProfilePage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/resumes',
                element: <RequirePermission permission={ResumeDocumentPermissions.Default} />,
                children: [
                  { index: true, element: page(() => import('@/features/resumes/pages/ResumesPage')) },
                  {
                    path: ':resumeId',
                    element: page(() => import('@/features/resumes/pages/ResumeDetailPage')),
                  },
                ],
              },
              {
                path: '/jobs',
                element: <RequirePermission permission={JobPermissions.Default} />,
                children: [
                  { index: true, element: page(() => import('@/features/jobs/pages/JobsPage')) },
                  { path: ':jobId', element: page(() => import('@/features/jobs/pages/JobDetailPage')) },
                ],
              },
              {
                path: '/openings',
                element: <RequirePermission permission={JobPermissions.Default} />,
                children: [
                  { index: true, element: page(() => import('@/features/jobs/pages/OpeningsPage')) },
                  { path: ':jobId', element: page(() => import('@/features/jobs/pages/OpeningDetailPage')) },
                ],
              },
              {
                path: '/matches/:matchId',
                element: (
                  <RequirePermission permission={JobMatchPermissions.Default}>
                    {page(() => import('@/features/matches/pages/MatchPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/applications',
                element: (
                  <RequirePermission permission={JobApplicationPermissions.Default}>
                    {page(() => import('@/features/applications/pages/ApplicationsPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/interviews',
                element: <RequirePermission permission={InterviewPracticePermissions.Default} />,
                children: [
                  { index: true, element: page(() => import('@/features/interviews/pages/InterviewsPage')) },
                  {
                    path: ':practiceId',
                    element: page(() => import('@/features/interviews/pages/InterviewPage')),
                  },
                ],
              },
              {
                path: '/assistant',
                element: (
                  <RequirePermission permission={CareerAssistantPermissions.Ask}>
                    {page(() => import('@/features/assistant/pages/AssistantPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/notes',
                element: (
                  <RequirePermission permission={CareerNotePermissions.Default}>
                    {page(() => import('@/features/notes/pages/NotesPage'))}
                  </RequirePermission>
                ),
              },
              // Opened from an invitation link; works in the personal context (the token names the company).
              {
                path: '/company/join',
                element: page(() => import('@/features/company/pages/AcceptInvitationPage')),
              },
              {
                path: '/company',
                element: <RequireCompany />,
                children: [
                  {
                    path: 'jobs',
                    element: <RequireCompanyPermission permission={JobPermissions.Default} />,
                    children: [
                      { index: true, element: page(() => import('@/features/jobs/pages/CompanyJobsPage')) },
                      {
                        path: ':jobId',
                        element: page(() => import('@/features/jobs/pages/CompanyJobDetailPage')),
                      },
                    ],
                  },
                  {
                    path: 'candidates',
                    element: <RequireCompanyPermission permission={CandidatePermissions.Default} />,
                    children: [
                      { index: true, element: page(() => import('@/features/talent/pages/CandidatesPage')) },
                      {
                        path: ':candidateId',
                        element: page(() => import('@/features/talent/pages/CandidateDetailPage')),
                      },
                    ],
                  },
                  {
                    path: 'search',
                    element: (
                      <RequireCompanyPermission permission={CandidatePermissions.Search}>
                        {page(() => import('@/features/talent/pages/TalentSearchPage'))}
                      </RequireCompanyPermission>
                    ),
                  },
                  {
                    path: 'members',
                    element: (
                      <RequireCompanyPermission permission={CompanyMembershipPermissions.Invite}>
                        {page(() => import('@/features/company/pages/MembersPage'))}
                      </RequireCompanyPermission>
                    ),
                  },
                ],
              },
              // Platform administration: host side, whatever company is selected.
              {
                path: '/admin',
                element: <RequirePermission permission={PlatformPermissions.Default} />,
                children: [
                  {
                    index: true,
                    element: page(() => import('@/features/platform/pages/PlatformOverviewPage')),
                  },
                  {
                    path: 'companies',
                    element: page(() => import('@/features/platform/pages/PlatformCompaniesPage')),
                  },
                  {
                    path: 'companies/:id',
                    element: page(() => import('@/features/platform/pages/PlatformCompanyPage')),
                  },
                  {
                    path: 'users',
                    element: page(() => import('@/features/platform/pages/PlatformUsersPage')),
                  },
                  {
                    path: 'users/:id',
                    element: page(() => import('@/features/platform/pages/PlatformUserPage')),
                  },
                  { path: 'jobs', element: page(() => import('@/features/platform/pages/PlatformJobsPage')) },
                  {
                    path: 'candidates',
                    element: page(() => import('@/features/platform/pages/PlatformCandidatesPage')),
                  },
                ],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
