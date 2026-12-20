# Vivid View website

Next.js site with a Payload CMS at `/admin`.

## Run it

```bash
npm install
npm run dev:cms      # site + CMS on http://localhost:3123, with a local database in ../.cms-db
npm run cms:import   # once, on an empty database: loads the content exported from Framer
```

Plain `npm run dev` also works without a database: pages then use the exported JSON in `src/content/cms`.

## How content flows

- `src/cms/collections.ts`: what editors can edit. After changing it, run `npm run cms:types`.
- `src/content/site-content.ts`: original wording of the fixed pages. `src/cms/globals.ts` builds their CMS screens from it.
- `src/lib/cms.ts`: every content read of the public site.
- Publishing in the CMS refreshes the site straight away. Drafts are only visible in the CMS.

Enquiries and newsletter sign-ups are saved under Inbox in the CMS.

## Two databases

- `npm run dev:cms` uses the local test database in `../.cms-db`.
- `npm run dev` uses the online Supabase database from `.env.local`. **Edits there are real.**

## Going live

The Supabase tables and content are already in place.

1. **First account.** Run `npm run dev`, open http://localhost:3000/admin and create it *before* deploying.
   Until one exists, anyone who opens `/admin` can create it.
2. **Cloudflare R2.** Create a bucket with a public address (a custom domain such as `media.thevividview.in`),
   add this CORS policy to it, and fill in the five `R2_*` values in `.env.local`:

   ```json
   [
     {
       "AllowedOrigins": ["https://thevividview.in", "https://www.thevividview.in", "http://localhost:3000"],
       "AllowedMethods": ["GET", "HEAD", "PUT"],
       "AllowedHeaders": ["content-type", "if-none-match"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

   Then run `npm run media:upload`. It can be run again safely.
3. **Vercel.** Import the GitHub repo, set **Root Directory** to `web`, and add these variables:

   | Variable | What it is |
   |---|---|
   | `DATABASE_URL` | Supabase connection string, with port **6543** (as in `.env.local`) |
   | `PAYLOAD_SECRET` | Same value as in `.env.local` |
   | `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL` | Cloudflare R2 |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Optional: enquiry emails and password resets |
   | `CONTACT_WEBHOOK_URL` | Optional: also forward enquiries to this address |

   Uploads from the CMS only work on addresses listed in the CORS policy, so not on `*.vercel.app` unless added.

The CMS is at `/admin` on the same domain as the site.

## Changing the CMS fields

Run `npm run cms:types`, then `npx payload migrate:create`, then `npx payload migrate`, and commit the result.
A migration that adds a table must also run `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` on it, so
Supabase's public API cannot read it.
