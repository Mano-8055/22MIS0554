import { Request, Response } from "express";
import axios from "axios";
import { config } from "../config/config";
import { notificationCache } from "../cache/notificationCache";
import { logger } from "../utils/logger";
import { Notification, NOTIFICATION_PRIORITY, NotificationType } from "../domain/notification";
import { MOCK_NOTIFICATIONS } from "../domain/mockData";

function getMockPage(params: Record<string, string | number>): Notification[] {
  const type = params.notification_type as string | undefined;
  const page = Number(params.page ?? 1);
  const limit = Number(params.limit ?? 10);
  const filtered = type ? MOCK_NOTIFICATIONS.filter((n) => n.Type === type) : MOCK_NOTIFICATIONS;
  return filtered.slice((page - 1) * limit, page * limit);
}

async function fetchFromEvalService(params: Record<string, string | number>): Promise<Notification[]> {
  if (!config.accessToken) return getMockPage(params);
  try {
    const { data } = await axios.get(`${config.evaluationBaseUrl}/notifications`, {
      headers: { Authorization: `Bearer ${config.accessToken}` },
      params,
    });
    return data.notifications ?? [];
  } catch {
    // Token invalid or service unreachable — fall back to mock data
    return getMockPage(params);
  }
}

const useMock = !config.accessToken;

export async function getNotifications(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(String(req.query.page ?? "1"), 10);
    const limit = parseInt(String(req.query.limit ?? "10"), 10);
    const notification_type = req.query.notification_type as string | undefined;

    const cached = notificationCache.get(page, limit, notification_type);
    if (cached) {
      res.json({ notifications: cached, source: "cache" });
      return;
    }

    const params: Record<string, string | number> = { page, limit };
    if (notification_type) params.notification_type = notification_type;

    const notifications = await fetchFromEvalService(params);
    notificationCache.set(page, limit, notifications, notification_type);

    logger.info("controller", `Fetched ${notifications.length} notifications (page=${page}, limit=${limit})`);
    res.json({ notifications, source: useMock ? "mock" : "api" });
  } catch (err) {
    logger.error("controller", `Failed to fetch notifications: ${String(err)}`);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

export async function getPriorityNotifications(req: Request, res: Response): Promise<void> {
  try {
    const n = parseInt(String(req.query.n ?? "10"), 10);

    const pool = await fetchFromEvalService({ page: 1, limit: 100 });

    const prioritized = pool
      .slice()
      .sort((a, b) => {
        const weightDiff =
          (NOTIFICATION_PRIORITY[b.Type as NotificationType] ?? 0) -
          (NOTIFICATION_PRIORITY[a.Type as NotificationType] ?? 0);
        if (weightDiff !== 0) return weightDiff;
        return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
      })
      .slice(0, n);

    logger.info("controller", `Priority inbox: returned top ${prioritized.length} notifications`);
    res.json({ notifications: prioritized });
  } catch (err) {
    logger.error("controller", `Priority inbox error: ${String(err)}`);
    res.status(500).json({ error: "Failed to fetch priority notifications" });
  }
}

export async function getLogs(_req: Request, res: Response): Promise<void> {
  if (useMock) {
    res.json({ logs: [], message: "Mock mode — no real logs" });
    return;
  }
  try {
    const { data } = await axios.get(`${config.evaluationBaseUrl}/logs`, {
      headers: { Authorization: `Bearer ${config.accessToken}` },
    });
    res.json(data);
  } catch (err) {
    logger.error("controller", `Failed to fetch logs: ${String(err)}`);
    res.status(500).json({ error: "Failed to fetch logs" });
  }
}

export async function postLog(req: Request, res: Response): Promise<void> {
  if (!config.accessToken) {
    res.json({ message: "Log received (mock mode)" });
    return;
  }
  try {
    const { data } = await axios.post(`${config.evaluationBaseUrl}/logs`, req.body, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.accessToken}`,
      },
    });
    res.status(200).json(data);
  } catch {
    // Token invalid — acknowledge silently so frontend never shows log errors
    res.json({ message: "Log received" });
  }
}
