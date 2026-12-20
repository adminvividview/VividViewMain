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

## Going live

Set these on the host:

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Supabase Postgres connection string |
| `PAYLOAD_SECRET` | Long random string |
| `R2_BUCKET`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_URL` | Cloudflare R2, for uploads |
| `NEXT_PUBLIC_MEDIA_BASE` | Public address of the fixed site media |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend account, for enquiry emails and password resets |
| `CONTACT_WEBHOOK_URL` | Optional: also forward enquiries to this address |

Then run `npx payload migrate` once to create the tables, import the content, and open `/admin`
**immediately** to create the first account: until one exists, anyone who opens it can.
After changing collections, run `npx payload migrate:create` and commit the result.
