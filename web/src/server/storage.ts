import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Where CMS uploads live: Cloudflare R2 when R2_BUCKET is set, otherwise a folder on this computer
 * (CMS_MEDIA_DIR). Files go straight from the browser to R2, because hosts cap request sizes.
 */
const env = process.env;
export const usesR2 = Boolean(env.R2_BUCKET);

export const filesDir = () => path.resolve(/*turbopackIgnore: true*/ env.CMS_MEDIA_DIR ?? path.join(process.cwd(), "..", "media-archive", "cms-online"));

let client: S3Client | undefined;
const s3 = () =>
  (client ??= new S3Client({
    endpoint: env.R2_ENDPOINT,
    region: "auto",
    requestChecksumCalculation: "WHEN_REQUIRED", // otherwise upload links carry a checksum R2 rejects
    credentials: { accessKeyId: env.R2_ACCESS_KEY_ID ?? "", secretAccessKey: env.R2_SECRET_ACCESS_KEY ?? "" },
  }));

/** A safe, unique storage name that keeps the original name readable. */
export function newKey(name: string) {
  const ext = (path.extname(name).toLowerCase().match(/^\.[a-z0-9]{1,5}$/) ?? [""])[0];
  const stem = path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "file";
  return `${stem}-${randomBytes(4).toString("hex")}${ext}`;
}

export const validKey = (key: string) => /^[a-z0-9-]+(\.[a-z0-9]{1,5})?$/.test(key);

/** Where the browser sends the file: a short-lived R2 link, or this site's own upload route. */
export async function uploadTarget(key: string, type: string): Promise<{ url: string; headers: Record<string, string> }> {
  if (!usesR2) return { url: `/api/admin/files/${key}`, headers: { "content-type": type, "x-vv": "1" } };
  const url = await getSignedUrl(s3(), new PutObjectCommand({ Bucket: env.R2_BUCKET, Key: key, ContentType: type }), { expiresIn: 600 });
  return { url, headers: { "content-type": type } };
}

/** Saves an upload on this computer (only when R2 is not set up). */
export async function saveLocal(key: string, body: ArrayBuffer) {
  await mkdir(filesDir(), { recursive: true });
  await writeFile(path.join(filesDir(), key), Buffer.from(body));
}

export async function removeFile(key: string) {
  if (usesR2) await s3().send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));
  else await rm(path.join(filesDir(), key), { force: true });
}

/** Folders of the original site media; everything else at the top level is a CMS upload. */
export const SITE_FOLDERS = ["images", "videos", "data", "fonts", "lottie"];
export const FREE_BYTES = 10e9; // Cloudflare R2 free tier

type Listing = { files: Map<string, number>; at: number };
let listing: Listing | undefined;
export const forgetListing = () => { listing = undefined; };

/** Every stored file and its size, cached for a minute (R2 lists 1000 files per request). */
export async function listStored(fresh = false): Promise<Map<string, number>> {
  if (!fresh && listing && Date.now() - listing.at < 60_000) return listing.files;
  const files = new Map<string, number>();
  if (usesR2) {
    let token: string | undefined;
    do {
      const r = await s3().send(new ListObjectsV2Command({ Bucket: env.R2_BUCKET, ContinuationToken: token }));
      for (const o of r.Contents ?? []) if (o.Key) files.set(o.Key, o.Size ?? 0);
      token = r.NextContinuationToken;
    } while (token);
  } else {
    for (const e of await readdir(filesDir(), { withFileTypes: true }).catch(() => [])) {
      if (e.isFile()) files.set(e.name, (await stat(path.join(filesDir(), e.name))).size);
    }
  }
  listing = { files, at: Date.now() };
  return files;
}

/** Runs a real write, public read and delete, so problems show up in the CMS and not on the site. */
export async function checkStorage(publicBase: string) {
  const steps: { step: string; ok: boolean; note?: string }[] = [];
  const key = `storage-check-${randomBytes(4).toString("hex")}.txt`;
  const run = async (step: string, fn: () => Promise<string | void>) => {
    try { steps.push({ step, ok: true, note: (await fn()) || undefined }); return true; }
    catch (e) { steps.push({ step, ok: false, note: (e as Error).message }); return false; }
  };
  if (usesR2) {
    if (!env.R2_ENDPOINT || !env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) steps.push({ step: "Settings", ok: false, note: "An R2_ value is missing on the server." });
    else if (await run("Save a test file", () => putFile(key, Buffer.from("ok"), "text/plain").then(() => {}))) {
      await run("Open it from the public address", async () => {
        if (!/^https:\/\//.test(publicBase)) throw new Error("NEXT_PUBLIC_FILES_BASE is not set to the bucket's https address.");
        const r = await fetch(`${publicBase}/${key}`, { cache: "no-store" });
        if (!r.ok) throw new Error(`The public address answered ${r.status}. Is public access on for the bucket?`);
      });
      await run("Delete the test file", () => removeFile(key));
    }
  } else {
    await run("Save and delete a test file on this computer", async () => { await saveLocal(key, new TextEncoder().encode("ok").buffer as ArrayBuffer); await removeFile(key); });
  }
  listing = undefined;
  return steps;
}

/** Stores a file from the server side (the content tool). The browser uploads through uploadTarget instead. */
export async function putFile(key: string, body: Buffer, type: string) {
  if (usesR2) await s3().send(new PutObjectCommand({ Bucket: env.R2_BUCKET, Key: key, Body: body, ContentType: type }));
  else await saveLocal(key, body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer);
}
