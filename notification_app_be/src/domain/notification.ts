export type NotificationType = "Event" | "Result" | "Placement" | "Farewell";
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";
export type LogStack = "backend" | "frontend";
export type BackendPackage = "Cache" | "controller" | "cron_job" | "db" | "domain";
export type FrontendPackage = "handler" | "repository" | "route" | "service";
export type SharedPackage = "auth" | "config" | "middleware" | "utils";
export type LogPackage = BackendPackage | FrontendPackage | SharedPackage;

export interface Notification {
  ID: string;
  Type: NotificationType;
  Result: string;
  Message: string;
  Timestamp: string;
}

export interface PaginatedNotifications {
  notifications: Notification[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface LogPayload {
  stack: LogStack;
  level: LogLevel;
  package: LogPackage;
  message: string;
}

export interface AuthTokenPayload {
  email: string;
  name: string;
  mobileNo: string;
  rollNo: string;
  clientId: string;
  clientSecret: string;
}

// Priority weight: higher = more important
export const NOTIFICATION_PRIORITY: Record<NotificationType, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
  Farewell: 0,
};
