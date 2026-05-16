import { useState, useEffect, useCallback } from "react";
import {
  fetchNotifications,
  computePriorityNotifications,
  type Notification,
  type FetchParams,
} from "../service/notificationService";
import { logger } from "../utils/logger";

interface UseNotificationsReturn {
  notifications: Notification[];
  priorityNotifications: Notification[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  setPage: (p: number) => void;
  refresh: () => void;
  markAsRead: (id: string) => void;
}

export function useNotifications(params: FetchParams = {}): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [priorityNotifications, setPriorityNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(params.page ?? 1);
  const limit = params.limit ?? 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications({
        ...params,
        page,
        limit,
      });
      const withRead = data.map((n) => ({ ...n, isRead: false }));
      setNotifications(withRead);
      setPriorityNotifications(computePriorityNotifications(withRead, 10));
      logger.info("handler", `Loaded ${withRead.length} notifications`);
    } catch (err) {
      const msg = "Failed to load notifications. Please try again.";
      setError(msg);
      logger.error("handler", msg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, params.notification_type]);

  useEffect(() => {
    load();
  }, [load]);

  function markAsRead(id: string): void {
    setNotifications((prev) =>
      prev.map((n) => (n.ID === id ? { ...n, isRead: true } : n))
    );
    setPriorityNotifications((prev) =>
      prev.map((n) => (n.ID === id ? { ...n, isRead: true } : n))
    );
  }

  const totalPages = Math.ceil(notifications.length / limit) || 1;

  return {
    notifications,
    priorityNotifications,
    loading,
    error,
    page,
    totalPages,
    setPage,
    refresh: load,
    markAsRead,
  };
}
