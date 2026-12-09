/**
 * Mirrors of the API enums (CareerPilot.Domain.Shared/Enums). The API serializes enums as numbers and accepts
 * numbers or names.
 */
type ValueOf<T> = T[keyof T];

export const AiChatRole = { User: 0, Assistant: 1 } as const;
export type AiChatRole = ValueOf<typeof AiChatRole>;

export const AiTaskKind = {
  Chat: 0,
  JobRequirements: 1,
  CareerAssistant: 2,
  InterviewQuestions: 3,
  InterviewFeedback: 4,
} as const;
export type AiTaskKind = ValueOf<typeof AiTaskKind>;

export const AiTaskStatus = { Pending: 0, Processing: 1, Completed: 2, Failed: 3 } as const;
export type AiTaskStatus = ValueOf<typeof AiTaskStatus>;

export const ApplicationStage = {
  Saved: 0,
  Applied: 1,
  Assessment: 2,
  Interview: 3,
  Offer: 4,
  Rejected: 5,
  Withdrawn: 6,
} as const;
export type ApplicationStage = ValueOf<typeof ApplicationStage>;

export const AssistantRetrievalMode = { Semantic: 0, Lexical: 1, NoSources: 2 } as const;
export type AssistantRetrievalMode = ValueOf<typeof AssistantRetrievalMode>;

export const AssistantSourceType = { Resume: 0, Job: 1, Note: 2 } as const;
export type AssistantSourceType = ValueOf<typeof AssistantSourceType>;

export const CandidateIndexStatus = {
  NotIndexed: 0,
  Pending: 1,
  Processing: 2,
  Indexed: 3,
  Failed: 4,
} as const;
export type CandidateIndexStatus = ValueOf<typeof CandidateIndexStatus>;

export const CandidateResumeAvailability = { NoResume: 0, NotApproved: 1, Approved: 2 } as const;
export type CandidateResumeAvailability = ValueOf<typeof CandidateResumeAvailability>;

export const CandidateSource = { Applied: 0, Referral: 1, Sourced: 2, Agency: 3, Other: 4 } as const;
export type CandidateSource = ValueOf<typeof CandidateSource>;

export const CandidateStatus = { Active: 0, Archived: 1 } as const;
export type CandidateStatus = ValueOf<typeof CandidateStatus>;

export const CompanyRole = { Owner: 1, Recruiter: 2, HiringManager: 3, CompanyViewer: 4 } as const;
export type CompanyRole = ValueOf<typeof CompanyRole>;

export const ConsentType = { PrivacyNotice: 1, AiProcessing: 2 } as const;
export type ConsentType = ValueOf<typeof ConsentType>;

export const EmploymentType = { FullTime: 0, PartTime: 1, Contract: 2, Temporary: 3, Internship: 4 } as const;
export type EmploymentType = ValueOf<typeof EmploymentType>;

export const EvaluationRecommendation = { StrongNo: 0, No: 1, Neutral: 2, Yes: 3, StrongYes: 4 } as const;
export type EvaluationRecommendation = ValueOf<typeof EvaluationRecommendation>;

export const InterviewFeedbackStatus = { NotRequested: 0, Pending: 1, Completed: 2, Failed: 3 } as const;
export type InterviewFeedbackStatus = ValueOf<typeof InterviewFeedbackStatus>;

export const InterviewLanguage = { Turkish: 0, English: 1 } as const;
export type InterviewLanguage = ValueOf<typeof InterviewLanguage>;

export const InterviewPracticeStatus = { Preparing: 0, Ready: 1, Failed: 2 } as const;
export type InterviewPracticeStatus = ValueOf<typeof InterviewPracticeStatus>;

export const InterviewQuestionCategory = {
  Behavioral: 0,
  Technical: 1,
  RoleSpecific: 2,
  Motivation: 3,
} as const;
export type InterviewQuestionCategory = ValueOf<typeof InterviewQuestionCategory>;

export const LiveEventKind = {
  ResumeAnalysis: 0,
  JobMatch: 1,
  RequirementExtraction: 2,
  InterviewQuestions: 3,
  InterviewFeedback: 4,
  AssistantAnswer: 5,
  CandidateResume: 6,
} as const;
export type LiveEventKind = ValueOf<typeof LiveEventKind>;

export const JobMatchStatus = { Pending: 0, Processing: 1, Completed: 2, Failed: 3 } as const;
export type JobMatchStatus = ValueOf<typeof JobMatchStatus>;

export const JobStatus = { Saved: 0, Draft: 1, Published: 2, Closed: 3 } as const;
export type JobStatus = ValueOf<typeof JobStatus>;

export const JobWorkMode = { OnSite: 0, Hybrid: 1, Remote: 2 } as const;
export type JobWorkMode = ValueOf<typeof JobWorkMode>;

export const MatchCriterion = {
  RequiredSkill: 0,
  PreferredSkill: 1,
  Language: 2,
  Experience: 3,
  WorkMode: 4,
  EmploymentType: 5,
  Location: 6,
} as const;
export type MatchCriterion = ValueOf<typeof MatchCriterion>;

export const MatchEvidenceSource = {
  Skills: 0,
  Experience: 1,
  Education: 2,
  Certification: 3,
  Language: 4,
  Preferences: 5,
} as const;
export type MatchEvidenceSource = ValueOf<typeof MatchEvidenceSource>;

export const MatchOutcome = {
  Matched: 0,
  Semantic: 1,
  Related: 2,
  Missing: 3,
  NotMet: 4,
  Unknown: 5,
} as const;
export type MatchOutcome = ValueOf<typeof MatchOutcome>;

export const PipelineStage = {
  Sourced: 0,
  Screening: 1,
  Interview: 2,
  Assessment: 3,
  Offer: 4,
  Hired: 5,
  Rejected: 6,
  Withdrawn: 7,
} as const;
export type PipelineStage = ValueOf<typeof PipelineStage>;

export const ResumeParseStatus = { Pending: 0, Processing: 1, Completed: 2, Approved: 3, Failed: 4 } as const;
export type ResumeParseStatus = ValueOf<typeof ResumeParseStatus>;

export const TalentAuditAction = {
  CandidateCreated: 0,
  CandidateUpdated: 1,
  CandidateArchived: 2,
  CandidateRestored: 3,
  CandidateDeleted: 4,
  ResumeUploaded: 5,
  ResumeDraftUpdated: 6,
  ResumeApproved: 7,
  ResumeDownloaded: 8,
  NoteAdded: 9,
  NoteUpdated: 10,
  NoteDeleted: 11,
  AddedToPipeline: 12,
  StageChanged: 13,
  RemovedFromPipeline: 14,
  EvaluationSaved: 15,
  Searched: 16,
  Applied: 17,
  Scored: 18,
} as const;
export type TalentAuditAction = ValueOf<typeof TalentAuditAction>;

export const TalentTextSearchMode = { None: 0, Semantic: 1, Lexical: 2 } as const;
export type TalentTextSearchMode = ValueOf<typeof TalentTextSearchMode>;
