/**
 * All site media lives outside the repo (see ../media-archive, later Cloudflare R2/Stream).
 * Reference media by its original Framer URL or by archive path; this resolves it against
 * NEXT_PUBLIC_MEDIA_BASE ("/media" in dev → served by src/app/media/[...path]/route.ts).
 */
const BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE ?? "/media").replace(/\/$/, "");
/** CMS uploads: the R2 bucket's public address, or /files (served from this computer). */
const FILES = (process.env.NEXT_PUBLIC_FILES_BASE || "/files").replace(/\/$/, "");

const FOLDER: Record<string, string> = {
  jpg: "images", jpeg: "images", png: "images", webp: "images", avif: "images", gif: "images", svg: "images",
  mp4: "videos", webm: "videos", mov: "videos",
  json: "data",
};

/** media("https://framerusercontent.com/images/abc.jpg?scale-down-to=1024") → "/media/images/abc.jpg" */
export function media(src: string): string {
  if (src.startsWith("/files/")) return FILES + src.slice(6); // uploaded through the CMS
  if (src.startsWith("/svg/")) return src;
  if (!src.startsWith("http")) return `${BASE}/${src.replace(/^\//, "")}`;
  const url = new URL(src);
  if (url.hostname !== "framerusercontent.com") return src;
  const file = url.pathname.split("/").pop()!;
  const ext = file.split(".").pop()!.toLowerCase();
  return `${BASE}/${FOLDER[ext] ?? "images"}/${file}`;
}

/** Address of an optional CMS image (undefined leaves the <img> empty instead of failing). */
export const pic = (i: { src: string } | null | undefined) => (i ? media(i.src) : undefined);
export const isVideo = (i: { src: string } | null | undefined) => /\.(mp4|webm)$/i.test(i?.src ?? "");
