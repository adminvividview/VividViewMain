import "server-only";
import postgres from "postgres";

/**
 * The one database connection of the site and the CMS (Supabase Postgres, or the local test
 * database started by scripts/with-db.mjs). Few connections per copy: hosts run many copies at once.
 * Live site (Vercel): Supabase's transaction pooler, port 6543, which shares a few database connections among
 * many copies. On this computer the session pooler (5432) works too, but it allows only 15 clients in all.
 * prepare: false is required by the transaction pooler.
 */
const building = process.env.NEXT_PHASE === "phase-production-build";
const g = globalThis as unknown as { __sql?: postgres.Sql };

export const connected = Boolean(process.env.DATABASE_URL);

export const sql: postgres.Sql =
  g.__sql ??
  (g.__sql = postgres(process.env.DATABASE_URL ?? "postgres://unset", {
    // Build workers run side by side, and so do copies on Vercel: keep each one small. PGlite (tests) needs 1.
    max: Number(process.env.DB_POOL_MAX) || (building ? 1 : process.env.VERCEL ? 2 : 4),
    idle_timeout: 10,
    connect_timeout: 10, // seconds: fail fast instead of hanging a page
    max_lifetime: 60 * 5, // replace connections regularly, so a broken one cannot linger
    prepare: false,
    onnotice: () => {},
  }));
