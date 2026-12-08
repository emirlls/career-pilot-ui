import { useQuery } from '@tanstack/react-query';
import { pollWhile } from '@/shared/lib/polling';
import { dashboardApi } from './api';

export const dashboardKeys = {
  mine: () => ['dashboard', 'mine'] as const,
};

/** Refreshes while AI work is queued, so finished analyses and matches show up without a reload. */
export const useDashboard = () =>
  useQuery({
    queryKey: dashboardKeys.mine(),
    queryFn: dashboardApi.getMine,
    refetchInterval: pollWhile((data) => data.pendingAiTaskCount > 0, 8000),
  });
