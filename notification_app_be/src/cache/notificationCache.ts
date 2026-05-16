import { Notification } from "../domain/notification";
import { logger } from "../utils/logger";

interface CacheEntry {
  data: Notification[];
  expiresAt: number;
}

const store = new Map<string, CacheEntry>();
const TTL_MS = 60 * 1000; // 1 minute

function buildKey(page: number, limit: number, type?: string): string {
  return `notifications:${page}:${limit}:${type ?? "all"}`;
}

export const notificationCache = {
  get(page: number, limit: number, type?: string): Notification[] | null {
    const key = buildKey(page, limit, type);
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      logger.debug("Cache", `Cache expired for key: ${key}`);
      return null;
    }
    logger.debug("Cache", `Cache hit for key: ${key}`);
    return entry.data;
  },

  set(page: number, limit: number, data: Notification[], type?: string): void {
    const key = buildKey(page, limit, type);
    store.set(key, { data, expiresAt: Date.now() + TTL_MS });
    logger.debug("Cache", `Cache set for key: ${key}`);
  },

  invalidate(): void {
    store.clear();
    logger.info("Cache", "Cache invalidated");
  },
};
