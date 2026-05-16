import axios from "axios";

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";
type FrontendPackage = "handler" | "repository" | "route" | "service" | "auth" | "config" | "middleware" | "utils";

async function sendLog(level: LogLevel, pkg: FrontendPackage, message: string): Promise<void> {
  try {
    // Route through backend to avoid CORS — Vite proxies /api → localhost:5001
    await axios.post("/api/logs", {
      stack: "frontend",
      level,
      package: pkg,
      message,
    });
  } catch {
    // Silently fail so logging never breaks the app
  }
}

export const logger = {
  debug: (pkg: FrontendPackage, msg: string) => sendLog("debug", pkg, msg),
  info: (pkg: FrontendPackage, msg: string) => sendLog("info", pkg, msg),
  warn: (pkg: FrontendPackage, msg: string) => sendLog("warn", pkg, msg),
  error: (pkg: FrontendPackage, msg: string) => sendLog("error", pkg, msg),
  fatal: (pkg: FrontendPackage, msg: string) => sendLog("fatal", pkg, msg),
};
