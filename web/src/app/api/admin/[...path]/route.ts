import { revalidatePath, revalidateTag } from "next/cache";
import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { CMS_TAG } from "@/lib/cms";
import { changePassword, confirmSetup, endSession, log, login, sameOrigin, session, setupSecret, verifyCode, type Admin } from "@/server/auth";
import * as content from "@/server/content";
import { sql } from "@/server/db";
import { hashPassword, passwordProblem } from "@/server/password";
import { ITEMS, PAGE_FIELDS, type ItemKind, type PageId } from "@/server/schema";
import { FREE_BYTES, SITE_FOLDERS, checkStorage, forgetListing, listStored, newKey, removeFile, saveLocal, uploadTarget, usesR2, validKey } from "@/server/storage";

/**
 * The admin's API. Everything but signing in needs a full session (password + app code), and every
 * change must come from the admin pages (x-vv header, same origin), never from another site.
 */
type Ctx = { params: Promise<{ path: string[] }> };
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
const fail = (error: string, status = 400, problems?: unknown) => json({ error, problems }, status);
const MAX = { image: 25 * 1024 * 1024, video: 300 * 1024 * 1024 };

function refreshSite() {
  revalidateTag(CMS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

const FILES_BASE = (process.env.NEXT_PUBLIC_FILES_BASE || "/files").replace(/\/$/, "");

/** Every place content lives (drafts and live versions), to find where a file is used. */
const contentTexts = () => sql<{ type: string; id: string; title: string; text: string }[]>`
  SELECT kind AS type, id::text AS id, coalesce(draft->>'title', '') AS title, draft::text || coalesce(published::text, '') AS text FROM cms_items
  UNION ALL SELECT 'page', key, key, draft::text || coalesce(published::text, '') FROM cms_pages`;
const usedIn = (texts: { text: string }[], key: string) => texts.some((t) => t.text.includes(`/files/${key}`));

const isKind = (k: string): k is ItemKind => k in ITEMS;
const isPage = (k: string): k is PageId => k in PAGE_FIELDS;

async function handle(req: Request, { params }: Ctx) {
  const path = (await params).path;
  const route = `${req.method} ${path.join("/")}`;
  const body = req.method === "GET" || req.method === "DELETE" || route.startsWith("PUT files/") ? null : await req.json().catch(() => ({}));
  if (req.method !== "GET" && !(await sameOrigin())) return fail("Not allowed.", 403);

  // ----- Signing in (no full session yet) -----
  if (route === "POST auth/login") {
    const r = await login(String(body.email ?? ""), String(body.password ?? ""));
    return r.ok ? json({ next: r.next }) : fail(r.error, 401);
  }
  if (route === "POST auth/code") {
    const r = await verifyCode(String(body.code ?? ""));
    return r.ok ? json({ ok: true }) : fail(r.error!, 401);
  }
  if (route === "GET auth/setup") {
    const s = await setupSecret();
    if (!s) return fail("Start again: enter your email and password.", 401);
    return json({ secret: s.secret, qr: await QRCode.toDataURL(s.uri, { margin: 1, width: 240 }) });
  }
  if (route === "POST auth/setup") {
    const r = await confirmSetup(String(body.code ?? ""));
    return r.ok ? json({ recovery: r.recovery }) : fail(r.error, 401);
  }
  if (route === "POST auth/logout") {
    await endSession();
    return json({ ok: true });
  }

  const s = await session();
  if (route === "GET me") return json(s ? { admin: s.admin, stage: s.stage } : { admin: null });
  if (!s || s.stage !== "full") return fail("Please sign in.", 401);
  const me: Admin = s.admin;
  const who = me.name || me.email;

  try {
    return (await act(route, path, body, req, who, me)) ?? fail("Not found.", 404);
  } catch (e) {
    if (e instanceof content.ContentError) return fail(e.message, 422, e.problems);
    console.error(route, e);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function act(route: string, path: string[], body: Record<string, unknown> | null, req: Request, who: string, me: Admin) {
  const [a, b, c] = path;
  const id = Number(b);
  const b2 = body ?? {};

  // ----- Preview: show drafts in this browser -----
  if (route === "GET preview") {
    (await draftMode()).enable();
    const to = new URL(req.url).searchParams.get("path") ?? "/";
    return NextResponse.redirect(new URL(to.startsWith("/") && !to.startsWith("//") ? to : "/", req.url));
  }
  if (route === "GET preview/exit") {
    (await draftMode()).disable();
    return json({ ok: true });
  }

  if (route === "GET dashboard") {
    const [pending, activity, counts] = await Promise.all([
      content.pending(),
      sql`SELECT at, actor, action, target FROM cms_activity ORDER BY at DESC LIMIT 25`,
      sql`SELECT (SELECT count(*)::int FROM cms_enquiries WHERE status = 'new') AS new_enquiries, (SELECT count(*)::int FROM cms_subscribers) AS subscribers`,
    ]);
    return json({ pending, activity, ...counts[0] });
  }

  // ----- Projects, blog posts, culture events -----
  if (a === "items" && isKind(b)) {
    if (route === `GET items/${b}`) return json({ items: await content.listItems(b) });
    if (route === `POST items/${b}`) return json({ id: await content.createItem(b, null, who) });
    if (route === `POST items/${b}/order`) {
      await content.reorder(b, (b2.ids as number[]).map(Number), who);
      refreshSite();
      return json({ ok: true });
    }
  }
  if (a === "item" && Number.isInteger(id)) {
    if (route === `GET item/${b}`) return json(await content.getItem(id));
    if (route === `PUT item/${b}`) {
      await content.saveItem(id, b2.data as Record<string, unknown>, who);
      return json(await content.getItem(id));
    }
    if (req.method === "POST" && c) {
      const fn = { publish: content.publishItem, unpublish: content.unpublishItem, discard: content.discardItem }[c];
      if (!fn) return null;
      await fn(id, who);
      if (c !== "discard") refreshSite();
      return json(await content.getItem(id));
    }
    if (route === `DELETE item/${b}`) {
      await content.deleteItem(id, who);
      refreshSite();
      return json({ ok: true });
    }
  }

  // ----- Fixed pages -----
  if (route === "GET pages") return json({ pages: await content.listPages() });
  if (a === "page" && isPage(b)) {
    if (route === `GET page/${b}`) return json(await content.getPageRow(b));
    if (route === `PUT page/${b}`) {
      await content.savePage(b, b2.data as Record<string, unknown>, who);
      return json(await content.getPageRow(b));
    }
    if (route === `POST page/${b}/publish`) {
      await content.publishPage(b, who);
      refreshSite();
      return json(await content.getPageRow(b));
    }
    if (route === `POST page/${b}/discard`) {
      await content.discardPage(b, who);
      return json(await content.getPageRow(b));
    }
  }

  // ----- Media library -----
  if (route === "GET media") {
    const q = `%${new URL(req.url).searchParams.get("q") ?? ""}%`;
    const type = new URL(req.url).searchParams.get("type") ?? "";
    const show = new URL(req.url).searchParams.get("show") ?? "";
    let rows: { key: string }[] = await sql<{ key: string }[]>`SELECT id, key, thumb, mime, size, width, height, alt, created_at FROM cms_media
      WHERE (alt ILIKE ${q} OR key ILIKE ${q}) AND mime LIKE ${type + "%"} ORDER BY created_at DESC, id DESC LIMIT ${show ? 5000 : 500}`;
    if (show === "unused") { const t = await contentTexts(); rows = rows.filter((m) => !usedIn(t, m.key)); }
    if (show === "missing") { const f = await listStored(); rows = rows.filter((m) => !f.has(m.key)); }
    return json({ media: rows.slice(0, 500) });
  }
  if (route === "GET storage") {
    const [files, rows, texts] = await Promise.all([listStored(new URL(req.url).searchParams.has("fresh")), sql<{ key: string; thumb: string | null }[]>`SELECT key, thumb FROM cms_media`, contentTexts()]);
    const site = { count: 0, bytes: 0 }, uploads = { count: 0, bytes: 0 };
    for (const [k, n] of files) { const g = SITE_FOLDERS.includes(k.split("/")[0]) && k.includes("/") ? site : uploads; g.count++; g.bytes += n; }
    const known = new Set(rows.flatMap((m) => [m.key, m.thumb]));
    return json({
      backend: usesR2 ? "r2" : "local", bucket: usesR2 ? process.env.R2_BUCKET : null, publicUrl: FILES_BASE,
      mediaBase: process.env.NEXT_PUBLIC_MEDIA_BASE ?? "/media", free: FREE_BYTES, site, uploads,
      total: site.bytes + uploads.bytes, library: rows.length,
      missing: rows.filter((m) => !files.has(m.key)).length,
      unused: rows.filter((m) => !usedIn(texts, m.key)).length,
      untracked: usesR2 ? [...files.keys()].filter((k) => !k.includes("/") && !known.has(k)).length : 0,
    });
  }
  if (route === "POST storage/check") {
    const steps = await checkStorage(FILES_BASE.startsWith("http") ? FILES_BASE : new URL(FILES_BASE, req.url).href);
    await log(who, "checked the storage", steps.every((s) => s.ok) ? "all fine" : "found a problem");
    return json({ steps });
  }
  if (route === "POST media/sign") {
    const type = String(b2.type ?? "");
    const kind = type.startsWith("video/") ? "video" : type.startsWith("image/") ? "image" : null;
    if (!kind || !/^(image\/(jpeg|png|webp|avif|gif|svg\+xml)|video\/(mp4|webm))$/.test(type)) return fail("Only images (JPG, PNG, WebP, AVIF, GIF, SVG) and videos (MP4, WebM).");
    if (Number(b2.size) > MAX[kind]) return fail(`Too big. ${kind === "video" ? "Videos" : "Images"} can be up to ${MAX[kind] / 1024 / 1024} MB.`);
    const key = newKey(String(b2.name ?? "file"));
    return json({ key, ...(await uploadTarget(key, type)) });
  }
  if (route === "POST media") {
    const key = String(b2.key ?? "");
    if (!validKey(key) || (b2.thumb && !validKey(String(b2.thumb)))) return fail("Bad file name.");
    const [m] = await sql`INSERT INTO cms_media (key, thumb, mime, size, width, height, alt, created_by)
      VALUES (${key}, ${(b2.thumb as string) ?? null}, ${String(b2.mime)}, ${Number(b2.size) || null}, ${Number(b2.width) || null}, ${Number(b2.height) || null}, ${String(b2.alt ?? "")}, ${who}) RETURNING *`;
    forgetListing();
    await log(who, "uploaded", key);
    return json(m);
  }
  if (a === "media" && Number.isInteger(id)) {
    if (route === `GET media/${b}/usage`) {
      const [m] = await sql<{ key: string }[]>`SELECT key FROM cms_media WHERE id = ${id}`;
      if (!m) return fail("Not found.", 404);
      const t = await contentTexts();
      return json({ url: `${FILES_BASE}/${m.key}`, used: t.filter((x) => usedIn([x], m.key)).map(({ type, id, title }) => ({ type, id, title })) });
    }
    if (route === `PATCH media/${b}`) {
      await sql`UPDATE cms_media SET alt = ${String(b2.alt ?? "")} WHERE id = ${id}`;
      return json({ ok: true });
    }
    if (route === `DELETE media/${b}`) {
      const [m] = await sql<{ key: string; thumb: string | null }[]>`SELECT key, thumb FROM cms_media WHERE id = ${id}`;
      if (!m) return fail("Not found.", 404);
      const needle = `%/files/${m.key}%`;
      const used = await sql`SELECT 1 FROM cms_items WHERE draft::text LIKE ${needle} OR published::text LIKE ${needle}
        UNION ALL SELECT 1 FROM cms_pages WHERE draft::text LIKE ${needle} OR published::text LIKE ${needle} LIMIT 1`;
      if (used.length) return fail("This file is still used on a page or in a draft. Remove it there first.", 409);
      await removeFile(m.key);
      if (m.thumb) await removeFile(m.thumb);
      await sql`DELETE FROM cms_media WHERE id = ${id}`;
      forgetListing();
      await log(who, "deleted file", m.key);
      return json({ ok: true });
    }
  }
  if (a === "files" && req.method === "PUT") {
    if (usesR2 || !validKey(b)) return fail("Not allowed.", 403);
    const data = await req.arrayBuffer();
    if (data.byteLength > MAX.video) return fail("Too big.", 413);
    await saveLocal(b, data);
    return json({ ok: true });
  }

  // ----- Inbox -----
  if (route === "GET inbox") {
    const [enquiries, subscribers] = await Promise.all([
      sql`SELECT id, data, status, notes, created_at FROM cms_enquiries ORDER BY created_at DESC LIMIT 500`,
      sql`SELECT id, email, created_at FROM cms_subscribers ORDER BY created_at DESC`,
    ]);
    return json({ enquiries, subscribers });
  }
  if (a === "enquiry" && route === `PATCH enquiry/${b}`) {
    const st = String(b2.status ?? "new");
    if (!["new", "contacted", "closed"].includes(st)) return fail("Unknown status.");
    await sql`UPDATE cms_enquiries SET status = ${st}, notes = ${String(b2.notes ?? "").slice(0, 5000)} WHERE id = ${id}`;
    return json({ ok: true });
  }
  if (route === `DELETE subscriber/${b}`) {
    await sql`DELETE FROM cms_subscribers WHERE id = ${id}`;
    return json({ ok: true });
  }

  // ----- Settings: enquiry emails, logins, own password -----
  if (route === "GET settings") {
    const [[n], admins] = await Promise.all([
      sql<{ value: { emails: string[] } }[]>`SELECT value FROM cms_settings WHERE key = 'notifications'`,
      sql`SELECT id, email, name, totp_enabled, created_at FROM cms_admins ORDER BY id`,
    ]);
    return json({ emails: n?.value.emails ?? [], admins, me: me.id, email: Boolean(process.env.RESEND_API_KEY), storage: usesR2 ? "Cloudflare R2" : "this computer" });
  }
  if (route === "PUT settings/emails") {
    const emails = (b2.emails as string[]).map((e) => e.trim().toLowerCase()).filter(Boolean);
    if (emails.some((e) => !/^\S+@\S+\.\S+$/.test(e))) return fail("One of the addresses is not an email address.");
    await sql`INSERT INTO cms_settings (key, value) VALUES ('notifications', ${sql.json({ emails })}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    await log(who, "changed the enquiry emails");
    return json({ ok: true });
  }
  if (route === "POST account/password") {
    const problem = passwordProblem(String(b2.next ?? ""));
    if (problem) return fail(problem);
    if (!(await changePassword(me.id, String(b2.current ?? ""), String(b2.next)))) return fail("Current password is wrong.", 401);
    await log(who, "changed their password");
    return json({ ok: true });
  }
  if (route === "POST admins") {
    const email = String(b2.email ?? "").trim().toLowerCase();
    const problem = !/^\S+@\S+\.\S+$/.test(email) ? "Enter an email address." : passwordProblem(String(b2.password ?? ""));
    if (problem) return fail(problem);
    const done = await sql`INSERT INTO cms_admins (email, name, password_hash) VALUES (${email}, ${String(b2.name ?? "")}, ${hashPassword(String(b2.password))}) ON CONFLICT (email) DO NOTHING RETURNING id`;
    if (!done.length) return fail("That email already has a login.");
    await log(who, "added a login for", email);
    return json({ ok: true });
  }
  if (a === "admins" && Number.isInteger(id)) {
    if (id === me.id) return fail("You cannot do this to your own login.");
    const [t] = await sql<{ email: string }[]>`SELECT email FROM cms_admins WHERE id = ${id}`;
    if (!t) return fail("Not found.", 404);
    if (route === `DELETE admins/${b}`) {
      await sql`DELETE FROM cms_admins WHERE id = ${id}`;
      await log(who, "removed the login of", t.email);
      return json({ ok: true });
    }
    if (route === `POST admins/${b}/reset-app`) {
      await sql`UPDATE cms_admins SET totp_enabled = false, totp_secret = NULL, totp_last = NULL, recovery_codes = '[]', failed_logins = 0, locked_until = NULL WHERE id = ${id}`;
      await sql`DELETE FROM cms_sessions WHERE admin_id = ${id}`;
      await log(who, "reset the authenticator app of", t.email);
      return json({ ok: true });
    }
  }
  return null;
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
