import { pbkdf2Sync, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** Passwords: scrypt. Logins moved from Payload keep Payload's pbkdf2 hash until their next login. */
const N = 32768, R = 8, P = 1, LEN = 64;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, LEN, { N, r: R, p: P, maxmem: 128 * N * R * 2 }).toString("hex");
  return `scrypt:${N}:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    return check(password, stored);
  } catch {
    return false; // an unreadable stored hash never signs anyone in, and never crashes the sign-in
  }
}

function check(password: string, stored: string): boolean {
  const [kind, ...rest] = stored.split(":");
  let actual: Buffer, expected: Buffer;
  if (kind === "scrypt") {
    const [n, salt, hash] = rest;
    expected = Buffer.from(hash, "hex");
    actual = scryptSync(password, salt, expected.length, { N: Number(n), r: R, p: P, maxmem: 128 * Number(n) * R * 2 });
  } else if (kind === "pbkdf2") {
    const [salt, hash] = rest;
    expected = Buffer.from(hash, "hex");
    actual = pbkdf2Sync(password, salt, 25000, expected.length, "sha256");
  } else return false;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const needsRehash = (stored: string) => !stored.startsWith(`scrypt:${N}:`);

export function passwordProblem(p: string) {
  if (p.length < 12) return "Use at least 12 characters.";
  if (p.length > 200) return "Use at most 200 characters.";
  return null;
}
