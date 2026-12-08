import type {
  InterviewFeedbackStatus,
  InterviewLanguage,
  InterviewPracticeStatus,
  InterviewQuestionCategory,
} from '@/shared/domain/enums';

export interface InterviewFeedback {
  summary: string;
  strengths: string[];
  improvements: string[];
  suggestedStructure: string | null;
}

export interface InterviewQuestion {
  id: string;
  order: number;
  text: string;
  category: InterviewQuestionCategory;
  answer: string | null;
  answeredAt: string | null;
  feedbackStatus: InterviewFeedbackStatus;
  feedback: InterviewFeedback | null;
  feedbackFailureCode: string | null;
}

export interface InterviewPractice {
  id: string;
  jobId: string | null;
  targetRole: string;
  language: InterviewLanguage;
  status: InterviewPracticeStatus;
  failureCode: string | null;
  questions: InterviewQuestion[];
  creationTime: string;
}

export interface InterviewPracticeCreateInput {
  jobId: string | null;
  targetRole: string | null;
  questionCount: number;
  language: InterviewLanguage;
}
