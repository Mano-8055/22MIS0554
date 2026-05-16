import express from "express";
import cors from "cors";
import { config } from "./config/config";
import { loggingMiddleware } from "./middleware/loggingMiddleware";
import notificationRoutes from "./routes/notificationRoutes";
import { postLog, getLogs } from "./controller/notificationController";
import { startCronJobs } from "./cron_job/notificationCron";
import { logger } from "./utils/logger";

const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(loggingMiddleware);

app.use("/api/notifications", notificationRoutes);

// Dedicated log endpoint — frontend logger POSTs here to avoid direct CORS to eval service
app.post("/api/logs", postLog);
app.get("/api/logs", getLogs);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

startCronJobs();

app.listen(config.port, () => {
  logger.info("config", `Backend server running on port ${config.port}`);
  console.log(`Server running on http://localhost:${config.port}`);
});

export default app;
