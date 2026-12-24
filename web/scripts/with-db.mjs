// Runs a command against a local Postgres (PGlite) stored in ../.cms-db, no install needed.
// Usage: node scripts/with-db.mjs <command...>   (CMS_DB_DIR picks another folder, for a throwaway test database.)   Reuses the database if another command already started it.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import net from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = 5455;
const running = await new Promise((r) => {
  const s = net.connect(port, "127.0.0.1", () => { s.destroy(); r(true); });
  s.on("error", () => r(false));
});
let db, server;
if (!running) {
  const dir = process.env.CMS_DB_DIR ?? "../.cms-db";
  mkdirSync(dir, { recursive: true });
  db = await PGlite.create(dir);
  server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 50 });
  await server.start();
}
const env = { ...process.env, DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres`, CMS_MEDIA_DIR: process.env.CMS_MEDIA_DIR_LOCAL ?? "../media-archive/cms", DB_POOL_MAX: "1" };
// Uploads stay on this computer, unless WITH_R2=1 lets the test use the R2 bucket from .env.local.
if (!process.env.WITH_R2) env.R2_BUCKET = "";
const child = spawn(process.argv.slice(2).join(" "), { stdio: "inherit", shell: true, env });
const stop = async (code) => { await server?.stop(); await db?.close(); process.exit(code ?? 0); };
child.on("exit", stop);
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
