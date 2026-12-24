import { apiClient, buildFormData } from './apiClient';
import type { NotificationsResponse, StatusMessageResponse } from '../types';

export const notificationService = {
  async getNotifications(userId: number): Promise<NotificationsResponse> {
    const form = buildFormData({ user_id: userId });
    const { data } = await apiClient.post<NotificationsResponse>('/get_notification.php', form);
    return data;
  },

  async markAsRead(notificationId: number): Promise<StatusMessageResponse> {
    const form = buildFormData({ notification_id: notificationId });
    const { data } = await apiClient.post<StatusMessageResponse>('/make_notification.php', form);
    return data;
  },
};
