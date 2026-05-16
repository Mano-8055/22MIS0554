import { Router } from "express";
import {
  getNotifications,
  getPriorityNotifications,
  getLogs,
  postLog,
} from "../controller/notificationController";

const router = Router();

// GET /api/notifications?page=1&limit=10&notification_type=Event
router.get("/", getNotifications);

// GET /api/notifications/priority?n=10
router.get("/priority", getPriorityNotifications);

// GET /api/logs
router.get("/logs", getLogs);

// POST /api/logs  — proxied from frontend logger to avoid CORS
router.post("/logs", postLog);

export default router;
