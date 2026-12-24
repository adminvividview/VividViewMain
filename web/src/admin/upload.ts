"use client";
import { api } from "./api";

export type MediaRow = { id: number; key: string; thumb: string | null; mime: string; size: number | null; width: number | null; height: number | null; alt: string; created_at: string };

/** Address of a CMS file in the admin (same rules as lib/media.ts). */
export const fileUrl = (key: string) => `${(process.env.NEXT_PUBLIC_FILES_BASE || "/files").replace(/\/$/, "")}/${key}`;

async function send(file: Blob, name: string, type: string) {
  const t = await api<{ key: string; url: string; headers: Record<string, string> }>("media/sign", "POST", { name, type, size: file.size });
  const res = await fetch(t.url, { method: "PUT", headers: t.headers, body: file });
  if (!res.ok) throw new Error(`Upload failed (${res.status}).`);
  return t.key;
}

/** Size of an image or video, and a small WebP preview for the library, made in the browser. */
async function inspect(file: File): Promise<{ width: number; height: number; thumb: Blob | null }> {
  const url = URL.createObjectURL(file);
  try {
    const el = file.type.startsWith("video/") ? document.createElement("video") : new Image();
    await new Promise<void>((ok, bad) => {
      if (el instanceof HTMLVideoElement) {
        el.muted = true;
        el.preload = "auto";
        el.onloadeddata = () => { el.currentTime = Math.min(1, (el.duration || 2) / 2); };
        el.onseeked = () => ok();
      } else el.onload = () => ok();
      el.onerror = () => bad(new Error("This file could not be read."));
      el.src = url;
    });
    const width = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
    const height = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
    if (file.type === "image/svg+xml" || !width) return { width, height, thumb: null };
    const scale = Math.min(1, 320 / width);
    const c = document.createElement("canvas");
    c.width = Math.round(width * scale);
    c.height = Math.round(height * scale);
    c.getContext("2d")!.drawImage(el, 0, 0, c.width, c.height);
    const thumb = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.8));
    return { width, height, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function uploadFile(file: File, alt = ""): Promise<MediaRow> {
  const { width, height, thumb } = await inspect(file);
  const key = await send(file, file.name, file.type);
  const thumbKey = thumb ? await send(thumb, `${file.name.replace(/\.[^.]+$/, "")}-thumb.webp`, "image/webp") : null;
  return api<MediaRow>("media", "POST", { key, thumb: thumbKey, mime: file.type, size: file.size, width, height, alt: alt || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") });
}

/** What a page stores for an image: its address and size, as the site renders it. */
export const toImage = (m: MediaRow) => ({ src: `/files/${m.key}`, alt: m.alt, width: m.width ?? 0, height: m.height ?? 0 });
