import { CAREER_PILOT, api } from '@/shared/api/http';
import type { AppNotification } from './types';

const BASE = `${CAREER_PILOT}/notifications`;

export const notificationApi = {
  list: () => api.get<{ items: AppNotification[] }>(BASE),
  unreadCount: () => api.get<number>(`${BASE}/unread-count`),
  markRead: (id: string) => api.post<void>(`${BASE}/${id}/read`),
  markAllRead: () => api.post<void>(`${BASE}/read-all`),
};
