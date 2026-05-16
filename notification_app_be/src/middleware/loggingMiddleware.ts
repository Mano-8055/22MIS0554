import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export function loggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`;

    if (res.statusCode >= 500) {
      logger.error("middleware", message);
    } else if (res.statusCode >= 400) {
      logger.warn("middleware", message);
    } else {
      logger.info("middleware", message);
    }
  });

  next();
}
