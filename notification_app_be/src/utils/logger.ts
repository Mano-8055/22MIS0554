import axios from "axios";
import { config } from "../config/config";
import { LogLevel, LogPackage, LogPayload } from "../domain/notification";

async function sendLog(payload: LogPayload): Promise<void> {
  try {
    await axios.post(`${config.evaluationBaseUrl}/logs`, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.accessToken}`,
      },
    });
  } catch {
    // Silently fail so logging never breaks the app
  }
}

export const logger = {
  debug: (pkg: LogPackage, message: string) =>
    sendLog({ stack: "backend", level: "debug", package: pkg, message }),
  info: (pkg: LogPackage, message: string) =>
    sendLog({ stack: "backend", level: "info", package: pkg, message }),
  warn: (pkg: LogPackage, message: string) =>
    sendLog({ stack: "backend", level: "warn", package: pkg, message }),
  error: (pkg: LogPackage, message: string) =>
    sendLog({ stack: "backend", level: "error", package: pkg, message }),
  fatal: (pkg: LogPackage, message: string) =>
    sendLog({ stack: "backend", level: "fatal", package: pkg, message }),
};
