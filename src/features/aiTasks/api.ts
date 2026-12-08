import { CAREER_PILOT, api } from '@/shared/api/http';
import type { AiTask } from './types';

export const aiTaskApi = {
  get: (id: string, tenantId?: string | null) =>
    api.get<AiTask>(`${CAREER_PILOT}/ai-tasks/${id}`, { tenantId }),
};
