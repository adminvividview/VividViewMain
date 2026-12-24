// Manage CMS logins from the command line, for when nobody can sign in.
//   npm run admin -- list
//   npm run admin -- add <email> [name]        asks for a first password
//   npm run admin -- password <email>          asks for a new password
//   npm run admin -- reset-app <email>         they set up the authenticator app again at next sign-in
//   npm run admin -- unlock <email>            clears the lock after too many wrong tries
// Uses DATABASE_URL from .env.local. The password is typed here, never stored in a file or shown.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";
import postgres from "postgres";

const [cmd, email, ...rest] = process.argv.slice(2);
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set (put it in .env.local)."); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, onnotice: () => {} });

const N = 32768;
const hash = (p) => { const salt = randomBytes(16).toString("hex"); return `scrypt:${N}:${salt}:${scryptSync(p, salt, 64, { N, r: 8, p: 1, maxmem: 128 * N * 8 * 2 }).toString("hex")}`; };

async function ask(q) {
  if (!process.stdin.isTTY) { const chunks = []; for await (const c of process.stdin) chunks.push(c); return Buffer.concat(chunks).toString().split(/\r?\n/)[0]; }
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => { if (s.startsWith(q)) process.stdout.write(s); }; // hide what is typed
  const a = await new Promise((r) => rl.question(q, r));
  rl.close(); process.stdout.write("\n");
  return a;
}
async function newPassword() {
  const p = await ask("New password (12+ characters, hidden): ");
  if (p.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
  if (process.stdin.isTTY && (await ask("Again: ")) !== p) { console.error("They do not match."); process.exit(1); }
  return p;
}
const who = () => { if (!email) { console.error("Give the email address."); process.exit(1); } return email.trim().toLowerCase(); };
const done = (rows, msg) => { console.log(rows.length ? msg : "No login with that email."); };

try {
  if (cmd === "list") {
    for (const a of await sql`SELECT email, name, totp_enabled, locked_until FROM cms_admins ORDER BY id`)
      console.log(`${a.email}  ${a.name || ""}  app: ${a.totp_enabled ? "set up" : "not set up"}${a.locked_until > new Date() ? "  LOCKED" : ""}`);
  } else if (cmd === "add") {
    const e = who();
    const r = await sql`INSERT INTO cms_admins (email, name, password_hash) VALUES (${e}, ${rest.join(" ")}, ${hash(await newPassword())}) ON CONFLICT (email) DO NOTHING RETURNING id`;
    console.log(r.length ? `Added ${e}. They set up the authenticator app at first sign-in at /admin.` : "That email already has a login.");
  } else if (cmd === "password") {
    const e = who();
    const r = await sql`UPDATE cms_admins SET password_hash = ${hash(await newPassword())}, failed_logins = 0, locked_until = NULL WHERE email = ${e} RETURNING id`;
    if (r.length) await sql`DELETE FROM cms_sessions WHERE admin_id = ${r[0].id}`;
    done(r, "Password changed. Signed out everywhere.");
  } else if (cmd === "reset-app") {
    const r = await sql`UPDATE cms_admins SET totp_enabled = false, totp_secret = NULL, totp_last = NULL, recovery_codes = '[]', failed_logins = 0, locked_until = NULL WHERE email = ${who()} RETURNING id`;
    if (r.length) await sql`DELETE FROM cms_sessions WHERE admin_id = ${r[0].id}`;
    done(r, "Authenticator app reset. They set it up again at the next sign-in.");
  } else if (cmd === "unlock") {
    done(await sql`UPDATE cms_admins SET failed_logins = 0, locked_until = NULL WHERE email = ${who()} RETURNING id`, "Unlocked.");
  } else {
    console.log("Commands: list, add <email> [name], password <email>, reset-app <email>, unlock <email>");
  }
} finally { await sql.end(); }
