import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { pageRequest } from '@/shared/api/types';
import { noteApi } from './api';
import type { CareerNoteSaveInput } from './types';

export const noteKeys = {
  all: () => ['career-notes'] as const,
  list: (page: number, filter: string) => ['career-notes', 'list', page, filter] as const,
};

export const useNotes = (page: number, filter: string) =>
  useQuery({
    queryKey: noteKeys.list(page, filter),
    queryFn: () => noteApi.getList({ ...pageRequest(page), filter: filter || undefined }),
    placeholderData: keepPreviousData,
  });

const useNotesChanged = () => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: noteKeys.all() });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export const useSaveNote = () => {
  const changed = useNotesChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CareerNoteSaveInput }) =>
      id ? noteApi.update(id, input) : noteApi.create(input),
    onSuccess: changed,
    meta: { successMessage: t('notes.saved') },
  });
};

export const useDeleteNote = () => {
  const changed = useNotesChanged();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => noteApi.delete(id),
    onSuccess: changed,
    meta: { successMessage: t('notes.deleted') },
  });
};
