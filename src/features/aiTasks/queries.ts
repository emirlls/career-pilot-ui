import { useQuery } from '@tanstack/react-query';
import { AiTaskStatus } from '@/shared/domain/enums';
import { pollWhile } from '@/shared/lib/polling';
import { aiTaskApi } from './api';

export const isAiTaskRunning = (status: AiTaskStatus) =>
  status === AiTaskStatus.Pending || status === AiTaskStatus.Processing;

/** Waiting in the queue: the model is busy with earlier work. */
export const isAiTaskQueued = (status: AiTaskStatus) => status === AiTaskStatus.Pending;

export const aiTaskKeys = {
  detail: (id: string) => ['ai-tasks', id] as const,
};

/** Follows a queued AI task until it completes or fails. */
export const useAiTask = (id: string | null, tenantId?: string | null) =>
  useQuery({
    queryKey: aiTaskKeys.detail(id ?? ''),
    queryFn: () => aiTaskApi.get(id!, tenantId),
    enabled: !!id,
    refetchInterval: pollWhile((task) => isAiTaskRunning(task.status), 2500),
  });
