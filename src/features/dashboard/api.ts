import { CAREER_PILOT, api } from '@/shared/api/http';
import type { IndividualDashboard } from './types';

export const dashboardApi = {
  getMine: () => api.get<IndividualDashboard>(`${CAREER_PILOT}/my-dashboard`),
};
