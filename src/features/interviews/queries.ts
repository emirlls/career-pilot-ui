import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { pageRequest } from '@/shared/api/types';
import { pollWhile } from '@/shared/lib/polling';
import { interviewApi } from './api';
import { isPracticeBusy } from './model/status';
import type { InterviewPracticeCreateInput } from './types';

export const interviewKeys = {
  all: () => ['interview-practices'] as const,
  list: (page: number) => ['interview-practices', 'list', page] as const,
  detail: (id: string) => ['interview-practices', 'detail', id] as const,
};

export const useInterviewPractices = (page: number) =>
  useQuery({
    queryKey: interviewKeys.list(page),
    queryFn: () => interviewApi.getList(pageRequest(page)),
    placeholderData: keepPreviousData,
    refetchInterval: pollWhile((result) => result.items.some(isPracticeBusy), 4000),
  });

export const useInterviewPractice = (id: string) =>
  useQuery({
    queryKey: interviewKeys.detail(id),
    queryFn: () => interviewApi.get(id),
    refetchInterval: pollWhile(isPracticeBusy, 3000),
  });

export const useCreatePractice = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: InterviewPracticeCreateInput) => interviewApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: interviewKeys.all() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('interviews.created') },
  });
};

export const useAnswerQuestion = (practiceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, answer }: { questionId: string; answer: string }) =>
      interviewApi.answer(practiceId, questionId, answer),
    onSuccess: (practice) => {
      queryClient.setQueryData(interviewKeys.detail(practice.id), practice);
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useDeletePractice = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => interviewApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: interviewKeys.all() });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    meta: { successMessage: t('interviews.deleted') },
  });
};
