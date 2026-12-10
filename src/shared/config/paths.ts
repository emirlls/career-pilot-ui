/** The account page's consents section, and the query parameter naming the consent to highlight in it. */
export const CONSENTS_SECTION_ID = 'consents';
export const CONSENT_QUERY_PARAM = 'consent';

export const paths = {
  home: '/',
  welcome: '/welcome',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  confirmEmail: '/confirm-email',
  account: '/account',
  /** The consents section of the account page, highlighting one consent when named. */
  consents: (consent?: string | null) =>
    `/account${consent ? `?${CONSENT_QUERY_PARAM}=${consent}` : ''}#${CONSENTS_SECTION_ID}`,
  profile: '/profile',
  resumes: '/resumes',
  resume: (id: string) => `/resumes/${id}`,
  jobs: '/jobs',
  job: (id: string) => `/jobs/${id}`,
  openings: '/openings',
  opening: (id: string) => `/openings/${id}`,
  /** A match report; one of an opening links back to the opening rather than to a saved job. */
  match: (id: string, source: 'personal' | 'opening' = 'personal') =>
    source === 'opening' ? `/matches/${id}?source=opening` : `/matches/${id}`,
  applications: '/applications',
  notes: '/notes',
  assistant: '/assistant',
  interviews: '/interviews',
  interview: (id: string) => `/interviews/${id}`,
  acceptInvitation: '/company/join',
  company: '/company',
  companyJobs: '/company/jobs',
  companyJob: (id: string) => `/company/jobs/${id}`,
  candidates: '/company/candidates',
  candidate: (id: string) => `/company/candidates/${id}`,
  talentSearch: '/company/search',
  companyMembers: '/company/members',
  admin: '/admin',
  adminCompanies: '/admin/companies',
  adminCompany: (id: string) => `/admin/companies/${id}`,
  adminUsers: '/admin/users',
  adminUser: (id: string) => `/admin/users/${id}`,
  adminJobs: '/admin/jobs',
  adminCandidates: '/admin/candidates',
} as const;

/** Builds /login?returnUrl=… so the user comes back to where they were. */
export const loginWithReturn = (returnUrl: string, page: 'login' | 'register' = 'login') =>
  `${page === 'login' ? paths.login : paths.register}?returnUrl=${encodeURIComponent(returnUrl)}`;

/**
 * Only same-app relative paths are accepted as return targets. Browsers read "/\" like "//" (protocol-relative)
 * and drop tabs/newlines from URLs ("/\t/x" becomes "//x"), so both are rejected after the leading "/".
 */
export const safeReturnUrl = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) && !/[\t\n\r]/.test(value) ? value : paths.home;
