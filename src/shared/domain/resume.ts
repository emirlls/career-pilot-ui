/** Shape of an AI resume analysis (ParsedResumeDto), shared by personal resumes and company candidates. */
export interface ResumeExperience {
  company: string | null;
  title: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  skills: string[];
  evidence: string | null;
}

export interface ResumeEducation {
  institution: string | null;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
  evidence: string | null;
}

export interface ResumeSkill {
  name: string;
  category: string;
  evidence: string | null;
  /** 0–1. */
  confidence: number;
}

export interface ResumeLanguage {
  name: string;
  level: string | null;
  evidence: string | null;
}

export interface ParsedResume {
  fullName: string | null;
  headline: string | null;
  summary: string | null;
  location: string | null;
  experiences: ResumeExperience[];
  education: ResumeEducation[];
  skills: ResumeSkill[];
  languages: ResumeLanguage[];
  certifications: string[];
}

/** Accepted resume files (ResumeDocumentConstants): PDF or DOCX up to 10 MiB. */
export const RESUME_ACCEPT =
  '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export const RESUME_MAX_BYTES = 10 * 1024 * 1024;

export const isAcceptedResumeFile = (file: File) =>
  /\.(pdf|docx)$/i.test(file.name) && file.size <= RESUME_MAX_BYTES;
