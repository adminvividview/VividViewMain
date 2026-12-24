import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { Secret, TOTP } from "otpauth";
import { sql } from "./db";
import { hashPassword, needsRehash, verifyPassword } from "./password";

/**
 * Admin sign-in: password, then a 6-digit code from an authenticator app (or a one-time recovery
 * code). A new login must set the app up before it can do anything else.
 * The cookie holds a random token; the database only keeps its SHA-256.
 */
export const COOKIE = "vv_admin";
const STEP_MINUTES = 10; // between password and code
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export type Admin = { id: number; email: string; name: string; totp_enabled: boolean };
export type Stage = "code" | "setup" | "full";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

async function startSession(adminId: number, stage: Stage) {
  const token = randomBytes(32).toString("base64url");
  const minutes = stage === "full" ? SESSION_HOURS * 60 : STEP_MINUTES;
  await sql`INSERT INTO cms_sessions (token_hash, admin_id, stage, expires_at) VALUES (${sha(token)}, ${adminId}, ${stage}, now() + ${minutes + " minutes"}::interval)`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: minutes * 60,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await sql`DELETE FROM cms_sessions WHERE token_hash = ${sha(token)}`;
  jar.delete(COOKIE);
}

/** The signed-in admin and how far they got, or null. */
export async function session(): Promise<{ admin: Admin; stage: Stage } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await sql<(Admin & { stage: Stage })[]>`
    SELECT a.id, a.email, a.name, a.totp_enabled, s.stage FROM cms_sessions s JOIN cms_admins a ON a.id = s.admin_id
    WHERE s.token_hash = ${sha(token)} AND s.expires_at > now()`;
  if (!row) return null;
  const { stage, ...admin } = row;
  return { admin, stage };
}

/** Mutating requests must come from the admin pages themselves (not another site). */
export async function sameOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return h.get("x-vv") === "1" && (!origin || new URL(origin).host === host);
}

type LoginResult = { ok: true; next: "code" | "setup" } | { ok: false; error: string };

export async function login(email: string, password: string): Promise<LoginResult> {
  const [a] = await sql<{ id: number; password_hash: string; totp_enabled: boolean; failed_logins: number; locked_until: Date | null }[]>`
    SELECT id, password_hash, totp_enabled, failed_logins, locked_until FROM cms_admins WHERE email = ${email.trim().toLowerCase()}`;
  const wrong = { ok: false as const, error: "Wrong email or password." };
  if (!a) {
    verifyPassword(password, hashPassword("timing")); // same work as a real check
    return wrong;
  }
  if (a.locked_until && a.locked_until > new Date()) return { ok: false, error: `Too many attempts. Try again after ${a.locked_until.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}.` };
  if (!verifyPassword(password, a.password_hash)) {
    await failed(a.id);
    return wrong;
  }
  if (needsRehash(a.password_hash)) await sql`UPDATE cms_admins SET password_hash = ${hashPassword(password)} WHERE id = ${a.id}`;
  const next = a.totp_enabled ? "code" : "setup";
  await startSession(a.id, next);
  return { ok: true, next };
}

async function failed(id: number) {
  await sql`UPDATE cms_admins SET failed_logins = failed_logins + 1,
    locked_until = CASE WHEN failed_logins + 1 >= ${MAX_FAILS} THEN now() + ${LOCK_MINUTES + " minutes"}::interval ELSE locked_until END
    WHERE id = ${id}`;
}

const totp = (email: string, secret: string) => new TOTP({ issuer: "Vivid View CMS", label: email, secret: Secret.fromBase32(secret), period: 30, digits: 6 });

/** Accepts a code once (never the same 30-second code twice). */
async function checkCode(adminId: number, code: string): Promise<boolean> {
  const [a] = await sql<{ email: string; totp_secret: string | null; totp_last: string | null; recovery_codes: string[] }[]>`
    SELECT email, totp_secret, totp_last, recovery_codes FROM cms_admins WHERE id = ${adminId}`;
  if (!a?.totp_secret) return false;
  const clean = code.replace(/\s/g, "");
  if (/^\d{6}$/.test(clean)) {
    const delta = totp(a.email, a.totp_secret).validate({ token: clean, window: 1 });
    if (delta === null) return false;
    const step = Math.floor(Date.now() / 30000) + delta;
    const used = await sql`UPDATE cms_admins SET totp_last = ${step} WHERE id = ${adminId} AND (totp_last IS NULL OR totp_last < ${step}) RETURNING id`;
    return used.length === 1;
  }
  const h = sha(clean.toLowerCase());
  if (!a.recovery_codes.includes(h)) return false;
  await sql`UPDATE cms_admins SET recovery_codes = ${sql.json(a.recovery_codes.filter((c) => c !== h))} WHERE id = ${adminId}`;
  return true;
}

export async function verifyCode(code: string): Promise<{ ok: boolean; error?: string }> {
  const s = await session();
  if (!s || s.stage !== "code") return { ok: false, error: "Start again: enter your email and password." };
  const [a] = await sql<{ locked_until: Date | null }[]>`SELECT locked_until FROM cms_admins WHERE id = ${s.admin.id}`;
  if (a.locked_until && a.locked_until > new Date()) return { ok: false, error: "Too many attempts. Try again later." };
  if (!(await checkCode(s.admin.id, code))) {
    await failed(s.admin.id);
    return { ok: false, error: "That code did not work. Use the newest code from the app." };
  }
  await sql`UPDATE cms_admins SET failed_logins = 0, locked_until = NULL WHERE id = ${s.admin.id}`;
  await endSession();
  await startSession(s.admin.id, "full");
  await log(s.admin.email, "signed in");
  return { ok: true };
}

/** Authenticator set-up: a new secret each time the screen opens, until it is confirmed. */
export async function setupSecret(): Promise<{ uri: string; secret: string } | null> {
  const s = await session();
  if (!s || s.stage !== "setup") return null;
  const secret = new Secret({ size: 20 }).base32;
  await sql`UPDATE cms_admins SET totp_secret = ${secret}, totp_last = NULL WHERE id = ${s.admin.id} AND NOT totp_enabled`;
  return { uri: totp(s.admin.email, secret).toString(), secret };
}

export async function confirmSetup(code: string): Promise<{ ok: true; recovery: string[] } | { ok: false; error: string }> {
  const s = await session();
  if (!s || s.stage !== "setup") return { ok: false, error: "Start again: enter your email and password." };
  if (!/^\d{6}$/.test(code.replace(/\s/g, "")) || !(await checkCode(s.admin.id, code))) return { ok: false, error: "That code did not work. Check the phone's time and use the newest code." };
  const recovery = Array.from({ length: 8 }, () => randomBytes(5).toString("hex").replace(/(.{5})/, "$1-"));
  await sql`UPDATE cms_admins SET totp_enabled = true, recovery_codes = ${sql.json(recovery.map(sha))}, failed_logins = 0, locked_until = NULL WHERE id = ${s.admin.id}`;
  await endSession();
  await startSession(s.admin.id, "full");
  await log(s.admin.email, "set up the authenticator app");
  return { ok: true, recovery };
}

export async function log(actor: string, action: string, target = "", detail = "") {
  await sql`INSERT INTO cms_activity (actor, action, target, detail) VALUES (${actor}, ${action}, ${target}, ${detail})`;
}

export async function changePassword(adminId: number, current: string, next: string) {
  const [a] = await sql<{ password_hash: string }[]>`SELECT password_hash FROM cms_admins WHERE id = ${adminId}`;
  if (!a || !verifyPassword(current, a.password_hash)) return false;
  await sql`UPDATE cms_admins SET password_hash = ${hashPassword(next)} WHERE id = ${adminId}`;
  await sql`DELETE FROM cms_sessions WHERE admin_id = ${adminId} AND stage <> 'full'`;
  return true;
}
