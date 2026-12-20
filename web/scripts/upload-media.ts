/**
 * Copies the CMS media library from this computer to Cloudflare R2. Safe to run again: files already
 * there are skipped. Needs the R2_* values and DATABASE_URL in .env.local.
 * Run: npm run media:upload
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getPayload } from "payload";
import config from "../src/payload.config";

const env = process.env;
const missing = ["R2_BUCKET", "R2_ENDPOINT", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_PUBLIC_URL"].filter((k) => !env[k]);
if (missing.length) {
  console.error(`Add these to .env.local first: ${missing.join(", ")}`);
  process.exit(1);
}

const dir = path.resolve(env.CMS_MEDIA_DIR ?? "../media-archive/cms");
const s3 = new S3Client({ endpoint: env.R2_ENDPOINT, region: "auto", requestChecksumCalculation: "WHEN_REQUIRED", credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! } });
const payload = await getPayload({ config });
const { docs } = await payload.find({ collection: "media", limit: 0, pagination: false, depth: 0 });

// Files added through the live CMS sit in their own folder in R2 and were never on this computer.
const files = docs.filter((d) => !d._objectKey).flatMap((d) => [
  { name: d.filename, type: d.mimeType },
  ...Object.values(d.sizes ?? {}).map((s) => ({ name: s?.filename, type: s?.mimeType })),
]).filter((f): f is { name: string; type: string } => Boolean(f.name));

const count = { sent: 0, skipped: 0 };
const failed: string[] = [];
async function send({ name, type }: { name: string; type: string }) {
  const Bucket = env.R2_BUCKET;
  const file = path.join(dir, name);
  const remote = await s3.send(new HeadObjectCommand({ Bucket, Key: name })).catch((e) => {
    if (e.$metadata?.httpStatusCode === 404) return null;
    throw e;
  });
  if (remote && (!existsSync(file) || remote.ContentLength === statSync(file).size)) return void count.skipped++;
  if (!existsSync(file)) throw new Error("not on this computer");
  await s3.send(new PutObjectCommand({ Bucket, Key: name, Body: createReadStream(file), ContentLength: statSync(file).size, ContentType: type }));
  if (++count.sent % 50 === 0) console.log(`  ${count.sent} uploaded`);
}

const queue = [...files];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let f = queue.shift(); f; f = queue.shift()) await send(f).catch((e) => failed.push(`${f!.name}: ${e.message}`));
  }),
);
console.log(`${files.length} files: ${count.sent} uploaded, ${count.skipped} already there, ${failed.length} failed.`);
if (failed.length) console.error(failed.slice(0, 20).join("\n"));
process.exit(failed.length ? 1 : 0);
