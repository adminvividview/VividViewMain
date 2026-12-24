// Applies db/migrations/*.sql in name order, each once, each in a transaction.
// Run: npm run db:migrate   (also runs before every Vercel build, see package.json "vercel-build")
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  console.log("No DATABASE_URL: no database changes made.");
  process.exit(0);
}
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, onnotice: () => {} });
const dir = path.resolve("db/migrations");
await sql`CREATE TABLE IF NOT EXISTS cms_migrations (name text PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())`;
await sql`ALTER TABLE cms_migrations ENABLE ROW LEVEL SECURITY`;
const done = new Set((await sql`SELECT name FROM cms_migrations`).map((r) => r.name));
for (const name of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  if (done.has(name)) continue;
  await sql.begin(async (tx) => {
    await tx.unsafe(readFileSync(path.join(dir, name), "utf8"));
    await tx`INSERT INTO cms_migrations (name) VALUES (${name})`;
  });
  console.log(`Applied ${name}`);
}
console.log("Database is up to date.");
await sql.end();
