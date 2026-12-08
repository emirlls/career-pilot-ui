/**
 * Permission names defined by the API (CareerPilot.Application.Contracts/Permissions). The granted set comes from
 * /api/abp/application-configuration (auth.grantedPolicies): personal permissions without a company, company
 * permissions with the company selected (`__tenant`). The API enforces them on every endpoint; the UI uses them
 * to hide what the user cannot do.
 */
const name = <const G extends string, const T extends string>(group: G, type: T) =>
  `CareerPilot.${group}.${type}` as const;

export const IndividualProfilePermissions = {
  Default: name('IndividualProfiles', 'Default'),
  Update: name('IndividualProfiles', 'Update'),
} as const;

export const CompanyMembershipPermissions = {
  Default: name('CompanyMemberships', 'Default'),
  Invite: name('CompanyMemberships', 'Invite'),
  Manage: name('CompanyMemberships', 'Manage'),
} as const;

export const AiTaskPermissions = {
  Default: name('AiTasks', 'Default'),
  Submit: name('AiTasks', 'Submit'),
} as const;

export const ResumeDocumentPermissions = {
  Default: name('ResumeDocuments', 'Default'),
  Upload: name('ResumeDocuments', 'Upload'),
  Delete: name('ResumeDocuments', 'Delete'),
  Parse: name('ResumeDocuments', 'Parse'),
} as const;

export const JobPermissions = {
  Default: name('Jobs', 'Default'),
  ManagePersonal: name('Jobs', 'ManagePersonal'),
  ManageCompany: name('Jobs', 'ManageCompany'),
  PublishCompany: name('Jobs', 'PublishCompany'),
} as const;

export const JobApplicationPermissions = {
  Default: name('JobApplications', 'Default'),
  Manage: name('JobApplications', 'Manage'),
} as const;

export const JobMatchPermissions = {
  Default: name('JobMatches', 'Default'),
  Create: name('JobMatches', 'Create'),
} as const;

export const CareerNotePermissions = {
  Default: name('CareerNotes', 'Default'),
  Manage: name('CareerNotes', 'Manage'),
} as const;

export const CareerAssistantPermissions = {
  Ask: name('CareerAssistant', 'Ask'),
} as const;

export const InterviewPracticePermissions = {
  Default: name('InterviewPractices', 'Default'),
  Manage: name('InterviewPractices', 'Manage'),
} as const;

export const MyAccountPermissions = {
  Default: name('MyAccount', 'Default'),
  Manage: name('MyAccount', 'Manage'),
} as const;

export const CandidatePermissions = {
  Default: name('Candidates', 'Default'),
  Manage: name('Candidates', 'Manage'),
  Delete: name('Candidates', 'Delete'),
  Note: name('Candidates', 'Note'),
  Search: name('Candidates', 'Search'),
  ManagePipeline: name('Candidates', 'ManagePipeline'),
  Evaluate: name('Candidates', 'Evaluate'),
  ViewAudit: name('Candidates', 'ViewAudit'),
} as const;

/** Platform administration; granted on the host side only (the seeded admin). */
export const PlatformPermissions = {
  Default: name('Platform', 'Default'),
  Manage: name('Platform', 'Manage'),
  Delete: name('Platform', 'Delete'),
} as const;

type ValuesOf<T> = T[keyof T];

export type PermissionName =
  | ValuesOf<typeof IndividualProfilePermissions>
  | ValuesOf<typeof CompanyMembershipPermissions>
  | ValuesOf<typeof AiTaskPermissions>
  | ValuesOf<typeof ResumeDocumentPermissions>
  | ValuesOf<typeof JobPermissions>
  | ValuesOf<typeof JobApplicationPermissions>
  | ValuesOf<typeof JobMatchPermissions>
  | ValuesOf<typeof CareerNotePermissions>
  | ValuesOf<typeof CareerAssistantPermissions>
  | ValuesOf<typeof InterviewPracticePermissions>
  | ValuesOf<typeof MyAccountPermissions>
  | ValuesOf<typeof CandidatePermissions>
  | ValuesOf<typeof PlatformPermissions>;
