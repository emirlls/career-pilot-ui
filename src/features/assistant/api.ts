import type { AiTask } from '@/features/aiTasks/types';
import { CAREER_PILOT, api } from '@/shared/api/http';
import type { AiChatRole } from '@/shared/domain/enums';

export interface AssistantMessage {
  role: AiChatRole;
  content: string;
}

export const assistantApi = {
  /** Queues a CareerAssistant AI task answered from the user's approved resumes, saved jobs and notes. */
  ask: (question: string, history: AssistantMessage[]) =>
    api.post<AiTask>(`${CAREER_PILOT}/career-assistant/questions`, { question, history }),
};
