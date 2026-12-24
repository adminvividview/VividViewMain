// Copies the site's media to Cloudflare R2. Safe to run again: files already there (same size) are skipped.
//   npm run r2:upload            upload everything missing
//   npm run r2:upload -- --check  only report what is missing
// Layout in the bucket:
//   images/, videos/, data/, fonts/, lottie/  the original site media  (NEXT_PUBLIC_MEDIA_BASE)
//   <key> at the top level                     CMS uploads, from cms-online (NEXT_PUBLIC_FILES_BASE)
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const env = process.env;
for (const k of ["R2_BUCKET", "R2_ENDPOINT", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"])
  if (!env[k]) { console.error(`${k} is empty in .env.local`); process.exit(1); }

const ROOT = path.resolve(env.MEDIA_ROOT ?? path.join(process.cwd(), "..", "media-archive"));
const SITE = ["images", "videos", "data", "fonts", "lottie"];
const check = process.argv.includes("--check");

const s3 = new S3Client({
  endpoint: env.R2_ENDPOINT, region: "auto", requestChecksumCalculation: "WHEN_REQUIRED",
  credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY },
});

const TYPES = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif",
  svg: "image/svg+xml", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", json: "application/json",
  woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf", pdf: "application/pdf",
};

async function walk(dir, prefix) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, `${prefix}${e.name}/`)));
    else out.push({ file: full, key: prefix + e.name, size: (await stat(full)).size });
  }
  return out;
}

const files = [];
for (const d of SITE) files.push(...(await walk(path.join(ROOT, d), `${d}/`).catch(() => [])));
files.push(...(await walk(path.join(ROOT, "cms-online"), "")));

const have = new Map();
let token;
do {
  const r = await s3.send(new ListObjectsV2Command({ Bucket: env.R2_BUCKET, ContinuationToken: token }));
  for (const o of r.Contents ?? []) have.set(o.Key, o.Size);
  token = r.NextContinuationToken;
} while (token);

const todo = files.filter((f) => have.get(f.key) !== f.size);
const gb = (n) => (n / 1e9).toFixed(2) + " GB";
console.log(`${files.length} files (${gb(files.reduce((a, f) => a + f.size, 0))}); already in R2: ${files.length - todo.length}; to upload: ${todo.length} (${gb(todo.reduce((a, f) => a + f.size, 0))})`);
if (check || !todo.length) process.exit(todo.length && check ? 2 : 0);

let done = 0, failed = 0;
const queue = [...todo];
async function worker() {
  for (let f; (f = queue.shift()); ) {
    const ext = f.key.split(".").pop().toLowerCase();
    for (let attempt = 1; ; attempt++) {
      try {
        await s3.send(new PutObjectCommand({
          Bucket: env.R2_BUCKET, Key: f.key, Body: createReadStream(f.file), ContentLength: f.size,
          ContentType: TYPES[ext] ?? "application/octet-stream",
          CacheControl: "public, max-age=31536000, immutable",
        }));
        break;
      } catch (e) {
        if (attempt === 3) { failed++; console.error(`failed: ${f.key}: ${e.message}`); break; }
      }
    }
    if (++done % 50 === 0 || done === todo.length) console.log(`${done}/${todo.length}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
console.log(failed ? `${failed} failed; run again to retry them.` : "All uploaded.");
process.exit(failed ? 1 : 0);
