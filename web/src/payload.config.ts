import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Culture, Media, PageSeo, Posts, Projects, Users } from "./cms/collections";

const dir = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;

export default buildConfig({
  // Outside development a real PAYLOAD_SECRET is mandatory (Payload refuses to start without one).
  secret: env.PAYLOAD_SECRET ?? (env.NODE_ENV === "production" ? "" : "local-development-only"),
  admin: { user: Users.slug, importMap: { baseDir: dir, importMapFile: path.join(dir, "app/(payload)/admin/importMap.js") }, meta: { titleSuffix: " | Vivid View CMS" } },
  collections: [Projects, Posts, Culture, Media, PageSeo, Users],
  editor: lexicalEditor(),
  db: postgresAdapter({ pool: { connectionString: env.DATABASE_URL ?? "" }, migrationDir: path.join(dir, "cms/migrations") }),
  graphQL: { disable: true },
  sharp,
  typescript: { outputFile: path.join(dir, "payload-types.ts") },
  plugins: [
    // Cloudflare R2 (S3 compatible). Until R2_BUCKET is set, uploads stay on local disk.
    s3Storage({
      enabled: Boolean(env.R2_BUCKET),
      bucket: env.R2_BUCKET ?? "",
      collections: { media: { disablePayloadAccessControl: true, generateFileURL: ({ filename }) => `${env.R2_PUBLIC_URL}/${encodeURIComponent(filename)}` } },
      clientUploads: true, // straight from browser to R2: hosts cap request bodies, videos are bigger
      config: {
        endpoint: env.R2_ENDPOINT,
        region: "auto",
        credentials: { accessKeyId: env.R2_ACCESS_KEY_ID ?? "", secretAccessKey: env.R2_SECRET_ACCESS_KEY ?? "" },
      },
    }),
  ],
});
