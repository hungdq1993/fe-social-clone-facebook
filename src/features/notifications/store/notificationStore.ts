import { create } from 'zustand';
import type { Notification } from '@/mocks/types';
import { mockDataService } from '@/mocks/mockDataService';

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  clearError: () => void;
}

export const useNotificationStore = create<NotificationState>()((set, _get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const notifications = await mockDataService.getNotifications(userId);
      const unreadCount = notifications.filter((n) => !n.read).length;
      set({ notifications, unreadCount, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch notifications';
      set({ error: message, isLoading: false });
    }
  },

  markAsRead: async (id: string) => {
    try {
      await mockDataService.markNotificationAsRead(id);
      set((state) => {
        const notifications = state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        );
        const unreadCount = notifications.filter((n) => !n.read).length;
        return { notifications, unreadCount };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to mark notification as read';
      set({ error: message });
    }
  },

  markAllAsRead: async (userId: string) => {
    try {
      await mockDataService.markAllNotificationsAsRead(userId);
      set((state) => {
        const notifications = state.notifications.map((n) => ({ ...n, read: true }));
        return { notifications, unreadCount: 0 };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to mark all notifications as read';
      set({ error: message });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useNotificationStore;
