import { useMutation } from '@tanstack/react-query';
import { assistantApi, type AssistantMessage } from './api';

export const useAskAssistant = () =>
  useMutation({
    mutationFn: ({ question, history }: { question: string; history: AssistantMessage[] }) =>
      assistantApi.ask(question, history),
  });
