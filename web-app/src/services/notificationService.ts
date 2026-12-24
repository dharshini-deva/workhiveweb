import type { NotificationItem } from '../types';
import { getJson } from './apiClient';

interface NotificationsResponse {
  success: boolean;
  message?: string;
  notifications: NotificationItem[];
}

export async function fetchNotifications(userId: string | number): Promise<NotificationItem[]> {
  const res = await getJson<NotificationsResponse>('/get_notifications.php', {
    user_id: userId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load notifications');
  return res.notifications || [];
}
