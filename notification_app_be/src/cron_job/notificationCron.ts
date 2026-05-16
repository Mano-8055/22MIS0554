import cron from "node-cron";
import { notificationCache } from "../cache/notificationCache";
import { logger } from "../utils/logger";

// Invalidate notification cache every 5 minutes to keep data fresh
export function startCronJobs(): void {
  cron.schedule("*/5 * * * *", () => {
    notificationCache.invalidate();
    logger.info("cron_job", "Scheduled cache invalidation executed");
  });

  logger.info("cron_job", "Cron jobs registered");
}
