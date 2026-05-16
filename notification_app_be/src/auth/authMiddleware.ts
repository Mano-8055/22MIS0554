import { Request, Response, NextFunction } from "express";
import { config } from "../config/config";
import { logger } from "../utils/logger";

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    logger.warn("auth", `Unauthorized request to ${req.originalUrl}`);
    res.status(401).json({ error: "Unauthorized: Missing or invalid token" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (token !== config.accessToken) {
    logger.warn("auth", `Invalid token on ${req.originalUrl}`);
    res.status(401).json({ error: "Unauthorized: Invalid token" });
    return;
  }

  next();
}
