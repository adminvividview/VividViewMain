"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/** Calls the admin API. Throws ApiError with the server's message (and field problems). */
export class ApiError extends Error {
  constructor(message: string, public status: number, public problems: { path: string; message: string }[] = []) { super(message); }
}

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  try {
    return await call<T>(path, method, body);
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") throw new ApiError("The server took too long to answer.", 504);
    if (e instanceof TypeError) throw new ApiError("Could not reach the server. Is it running?", 0);
    throw e;
  }
}

async function call<T>(path: string, method: string, body?: unknown): Promise<T> {
  // Never wait forever: after 20 seconds the screen shows an error with "Try again".
  const res = await fetch(`/api/admin/${path}`, {
    signal: AbortSignal.timeout(20_000),
    method,
    headers: { "x-vv": "1", ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith("auth/") && typeof window !== "undefined") window.location.href = "/admin/login";
  if (!res.ok) throw new ApiError(data.error ?? "Something went wrong.", res.status, data.problems ?? []);
  return data as T;
}

// ---------- Remembered answers, so switching tabs is instant ----------
// A screen shows what it got last time straight away, then quietly refreshes it.

const cache = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<(v: unknown) => void>>();

function fetchInto<T>(path: string): Promise<T> {
  let p = inflight.get(path) as Promise<T> | undefined;
  if (!p) {
    p = api<T>(path).then((v) => { cache.set(path, v); listeners.get(path)?.forEach((f) => f(v)); return v; }).finally(() => inflight.delete(path));
    inflight.set(path, p);
  }
  return p;
}

/** Loads in the background so the screen is ready before it is opened. */
export const prefetch = (...paths: string[]) => paths.forEach((p) => { if (!cache.has(p)) fetchInto(p).catch(() => {}); });
/** Forget a remembered answer after a change (the next visit loads it fresh). */
export const forget = (prefix: string) => { for (const k of cache.keys()) if (k.startsWith(prefix)) cache.delete(k); };
export const remember = (path: string, v: unknown) => { cache.set(path, v); listeners.get(path)?.forEach((f) => f(v)); };

export function useApi<T>(path: string | null): { data: T | undefined; error: string | null; reload: () => Promise<unknown>; set: (v: T) => void } {
  const subscribe = useCallback((f: () => void) => {
    if (!path) return () => {};
    if (!listeners.has(path)) listeners.set(path, new Set());
    listeners.get(path)!.add(f);
    return () => { listeners.get(path)?.delete(f); };
  }, [path]);
  const data = useSyncExternalStore(subscribe, () => (path ? (cache.get(path) as T | undefined) : undefined), () => undefined);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (path) fetchInto<T>(path).then(() => setError(null), (e: Error) => setError(e.message));
  }, [path]);
  const reload = useCallback(() => (path ? fetchInto(path) : Promise.resolve()), [path]);
  const set = useCallback((v: T) => { if (path) remember(path, v); }, [path]);
  return { data, error, reload, set };
}
