# Vivid View website

Next.js site with its own small CMS at `/admin`: password plus authenticator-app sign-in, drafts, previews and drag-and-drop.

## Run it

```bash
npm install
npm run dev          # site + CMS on http://localhost:3000, using the online Supabase database from .env.local
npm run dev:cms      # the same on http://localhost:3123, with a local test database in ../.cms-db
```

**Edits made with `npm run dev` are real**: they go to the online database. Use `dev:cms` to try things out.
Without a `DATABASE_URL`, pages fall back to the JSON content in `src/content`.

## How content works

- Content lives in Supabase, in the `cms_*` tables. Each project, post, culture event and page has a
  **draft** and a **published** version, both stored in the shape the site renders.
- Saving keeps a draft. **Publish** puts it on the site and refreshes the cached pages straight away.
- **Preview** shows drafts in the browser of a signed-in editor only (Next draft mode).
- `src/server/schema.ts`: every editable field. The CMS screens and the checks are built from it.
- `src/server/content.ts`: reading and saving drafts, publishing. `src/lib/cms.ts`: what the public site reads.
- `src/app/api/admin/[...path]/route.ts`: the CMS API. `src/admin/` and `src/app/(admin)/`: the CMS screens.
- Uploads are stored in Cloudflare R2 when `R2_BUCKET` is set, otherwise in `../media-archive/cms-online`.
  The site's original images and videos (from Framer) are served from `NEXT_PUBLIC_MEDIA_BASE`.

**Building pages.** Under Pages > "+ New page", a page is built from sections (hero, text, image with
text, gallery, video, cards, numbers, questions, call to action, quote, buttons, space) and published at
`thevividview.in/<address>`. Every original page also has "Extra sections" at the bottom. Section types
are defined in `BLOCKS` in `src/server/schema.ts` and drawn by `src/components/blocks/Blocks.tsx`:
add a type in both places and it appears in the CMS.

Enquiries and newsletter sign-ups are saved under **Inbox** in the CMS.

## Changing content from the terminal (Claude)

`npm run content -- help` lists the commands. The tool reads content and saves changes **as drafts only**,
logged with "Claude" as the author; it cannot publish or delete. A person then opens the CMS, checks the
preview and presses Publish. Rich text is read and written as simple Markdown.

```bash
npm run content -- status                         # what is waiting to be published
npm run content -- get post <slug>                # current draft
npm run content -- save post <slug> changes.json  # only the fields in the file change
npm run content -- media add photo.jpg "Description"   # upload; prints the value for an image field
```

## Logins

Everyone signs in with a password and a 6-digit code from an authenticator app (Google Authenticator,
Microsoft Authenticator, 1Password, …). The app is set up at the first sign-in, which also shows
8 one-time recovery codes. Five wrong tries lock the login for 15 minutes.

Logins can be added and reset under **Settings**, or from the command line when nobody can sign in:

```bash
npm run admin -- list
npm run admin -- add someone@example.com "Their Name"   # asks for a first password
npm run admin -- password someone@example.com           # new password
npm run admin -- reset-app someone@example.com          # set up the authenticator app again
npm run admin -- unlock someone@example.com
```

## Database changes

Never change the online database by hand. Add a numbered file to `db/migrations/` (e.g. `002_something.sql`)
and run `npm run db:migrate`. Each file runs once, in a transaction. A new table must also get
`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`, so Supabase's public API cannot read it.

## Going live

The Supabase tables and content are in place.

1. **Cloudflare R2.** Create a bucket with a public address (a custom domain such as `files.thevividview.in`),
   add this CORS policy, and fill in the `R2_*` values and `NEXT_PUBLIC_FILES_BASE` in `.env.local`:

   ```json
   [
     {
       "AllowedOrigins": ["https://thevividview.in", "https://www.thevividview.in", "http://localhost:3000"],
       "AllowedMethods": ["GET", "HEAD", "PUT"],
       "AllowedHeaders": ["content-type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

   Then run `npm run r2:upload` to copy the site's media into the bucket (safe to re-run; `-- --check` only reports
   what is missing), and set `NEXT_PUBLIC_MEDIA_BASE` to the same public address as `NEXT_PUBLIC_FILES_BASE`.
   Until the real domain is connected, the bucket's r2.dev address works; add the Vercel address to the CORS list.
   **Media library → Storage** in the CMS shows the space used, files that are unused or missing, and runs a live
   check (save, open from the public address, delete).
2. **Vercel.** Import the GitHub repo, set **Root Directory** to `web` (the region is Mumbai, `bom1`, next to the database, set in `vercel.json`), set the build command to
   `npm run db:migrate && npm run build`, and add these variables:

   | Variable | What it is |
   |---|---|
   | `DATABASE_URL` | Supabase **"Transaction pooler"** string, port **6543**: the same as `.env.local` with `:5432/` changed to `:6543/`. The session pooler allows only 15 clients, which Vercel's many copies (and the build) run out of. |
   | `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Cloudflare R2 |
   | `NEXT_PUBLIC_FILES_BASE` | The bucket's public address |
   | `NEXT_PUBLIC_MEDIA_BASE` | Where the original site media is served from |
   | `RESEND_API_KEY`, `EMAIL_FROM` | Optional: enquiry emails |
   | `CONTACT_WEBHOOK_URL` | Optional: also forward enquiries to this address |

   Uploads from the CMS only work on addresses listed in the CORS policy, so not on `*.vercel.app` unless added.

The CMS is at `/admin` on the same domain as the site.
