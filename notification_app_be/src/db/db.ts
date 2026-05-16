import { logger } from "../utils/logger";

// Placeholder DB connection module.
// In production: replace with pg (PostgreSQL) or mysql2 client.
// Connection config should come from environment variables.

export interface DBConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

let connected = false;

export async function connectDB(cfg: DBConfig): Promise<void> {
  try {
    // const pool = new Pool(cfg);  // uncomment for real pg connection
    connected = true;
    logger.info("db", `Database connection established to ${cfg.host}:${cfg.port}/${cfg.database}`);
  } catch (err) {
    logger.fatal("db", `Database connection failed: ${String(err)}`);
    throw err;
  }
}

export function isConnected(): boolean {
  return connected;
}
