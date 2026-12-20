import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { resendAdapter } from "@payloadcms/email-resend";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Culture, Enquiries, Filters, Media, PageSeo, Posts, Projects, Subscribers, Users } from "./cms/collections";
import { Notifications, Pages } from "./cms/globals";

const dir = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;

export default buildConfig({
  // Outside development a real PAYLOAD_SECRET is mandatory (Payload refuses to start without one).
  secret: env.PAYLOAD_SECRET ?? (env.NODE_ENV === "production" ? "" : "local-development-only"),
  admin: { user: Users.slug, importMap: { baseDir: dir, importMapFile: path.join(dir, "app/(payload)/admin/importMap.js") }, meta: { titleSuffix: " | Vivid View CMS" } },
  collections: [Projects, Posts, Culture, Media, Enquiries, Subscribers, PageSeo, Filters, Users],
  globals: [...Pages, Notifications],
  // Enquiry emails and password resets. Without a key, emails are only written to the server log.
  ...(env.RESEND_API_KEY && {
    email: resendAdapter({ apiKey: env.RESEND_API_KEY, defaultFromAddress: env.EMAIL_FROM ?? "", defaultFromName: "Vivid View website" }),
  }),
  editor: lexicalEditor(),
  // Only the local database follows schema changes by itself; an online one changes through migrations.
  db: postgresAdapter({
    push: (env.DATABASE_URL ?? "").includes("@127.0.0.1:"),
    pool: { connectionString: env.DATABASE_URL ?? "" }, migrationDir: path.join(dir, "cms/migrations"),
  }),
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
