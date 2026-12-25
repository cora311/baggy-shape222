import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

const isLocalDb =
  databaseUrl.includes("127.0.0.1") || databaseUrl.includes("localhost");

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    // Managed Postgres (Neon, Render, …) requires SSL; local dev does not.
    ...(isLocalDb ? {} : { ssl: { rejectUnauthorized: false } }),
    // Serverless hosts fan out into many instances — keep each pool small
    // so we don't exhaust the database connection limit.
    ...(isLocalDb ? {} : { max: 5 }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
