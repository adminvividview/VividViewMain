// Runs a command against a local Postgres (PGlite) stored in ../.cms-db, no install needed.
// Usage: node scripts/with-db.mjs <command...>   Reuses the database if another command already started it.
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
  mkdirSync("../.cms-db", { recursive: true });
  db = await PGlite.create("../.cms-db");
  server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 50 });
  await server.start();
}
const env = { ...process.env, DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres`, PAYLOAD_SECRET: process.env.PAYLOAD_SECRET ?? "local-development-only", CMS_MEDIA_DIR: "../media-archive/cms", R2_BUCKET: "" };
const child = spawn(process.argv.slice(2).join(" "), { stdio: "inherit", shell: true, env });
const stop = async (code) => { await server?.stop(); await db?.close(); process.exit(code ?? 0); };
child.on("exit", stop);
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
