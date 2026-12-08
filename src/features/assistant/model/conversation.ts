import { AiChatRole } from '@/shared/domain/enums';
import type { AssistantMessage } from '../api';

/** API limits (CareerAssistantConstants): at most 6 history messages of up to 4000 characters each. */
export const MAX_HISTORY_MESSAGES = 6;
export const MAX_HISTORY_CONTENT = 4000;
export const MAX_QUESTION_LENGTH = 2000;

export interface Exchange {
  id: string;
  question: string;
  taskId: string | null;
  /** Filled once the answer arrived; only answered exchanges go into the history. */
  answer: string | null;
}

/** The latest answered turns as user/assistant messages, trimmed to the API's limits. */
export const buildHistory = (exchanges: Exchange[]): AssistantMessage[] =>
  exchanges
    .filter((e) => e.answer)
    .flatMap((e) => [
      { role: AiChatRole.User, content: e.question.slice(0, MAX_HISTORY_CONTENT) },
      { role: AiChatRole.Assistant, content: e.answer!.slice(0, MAX_HISTORY_CONTENT) },
    ])
    .slice(-MAX_HISTORY_MESSAGES);

export type AnswerPart = { kind: 'text'; text: string } | { kind: 'citation'; id: string };

/** Splits "… deneyimin var [S1][S2]." into text and citation markers. */
export const splitCitations = (answer: string): AnswerPart[] =>
  answer
    .split(/(\[S\d+\])/g)
    .filter(Boolean)
    .map((part) => {
      const marker = /^\[(S\d+)\]$/.exec(part);
      return marker ? { kind: 'citation', id: marker[1]! } : { kind: 'text', text: part };
    });
