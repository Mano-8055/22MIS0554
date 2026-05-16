import axios from "axios";
import { logger } from "../utils/logger";

export type NotificationType = "Event" | "Result" | "Placement" | "Farewell";

export interface Notification {
  ID: string;
  Type: NotificationType;
  Result: string;
  Message: string;
  Timestamp: string;
  isRead?: boolean;
}

export interface FetchParams {
  page?: number;
  limit?: number;
  notification_type?: string;
}

export const PRIORITY_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
  Farewell: 0,
};

export async function fetchNotifications(params: FetchParams = {}): Promise<Notification[]> {
  try {
    logger.info("service", `Fetching notifications page=${params.page ?? 1}`);
    const { data } = await axios.get(`/api/notifications`, {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        ...(params.notification_type ? { notification_type: params.notification_type } : {}),
      },
    });
    return data.notifications ?? [];
  } catch (err) {
    logger.error("service", `Failed to fetch notifications: ${String(err)}`);
    throw err;
  }
}

export function computePriorityNotifications(notifications: Notification[], n: number): Notification[] {
  return notifications
    .slice()
    .sort((a, b) => {
      const weightDiff = (PRIORITY_WEIGHT[b.Type] ?? 0) - (PRIORITY_WEIGHT[a.Type] ?? 0);
      if (weightDiff !== 0) return weightDiff;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    })
    .slice(0, n);
}
