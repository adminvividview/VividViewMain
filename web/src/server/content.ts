import "server-only";
import { isDeepStrictEqual } from "node:util";
import { CONTENT, type PageKey } from "@/content/site-content";
import { sql } from "./db";
import { ITEMS, PAGE_FIELDS, RESERVED, blankOf, validate, type ItemKind, type PageId, type Problem } from "./schema";

/**
 * Every change to content goes through here: the admin screens and the Claude content tool
 * (scripts/content.ts) alike. Saving only touches the draft; visitors see it after "publish".
 */
export type Status = "published" | "changed" | "draft";
const status = (draft: unknown, published: unknown): Status => (published === null ? "draft" : isDeepStrictEqual(draft, published) ? "published" : "changed");

type Json = Record<string, unknown>;
type ItemRow = { id: number; kind: ItemKind; position: number; draft: Json; published: Json | null; updated_at: Date; updated_by: string | null };

export class ContentError extends Error {
  constructor(message: string, public problems: Problem[] = []) { super(message); }
}

async function log(actor: string, action: string, target: string, detail = "") {
  await sql`INSERT INTO cms_activity (actor, action, target, detail) VALUES (${actor}, ${action}, ${target}, ${detail})`;
}

const itemName = (kind: ItemKind, d: Json) => `${ITEMS[kind].label} "${String(d[ITEMS[kind].title] ?? "")}"`;

export async function listItems(kind: ItemKind) {
  // Only what the list shows (not every project's full text), and "changed" worked out in the database.
  const t = ITEMS[kind].title;
  const rows = await sql<{ id: number; title: string | null; slug: string | null; section: string | null; image: string | null; is_live: boolean; same: boolean; updated_at: Date; updated_by: string | null }[]>`
    SELECT id, draft->>${t} AS title, draft->>'slug' AS slug, draft->>'section' AS section,
      coalesce(draft->'heroImage'->>'src', draft->'image'->>'src', draft->'images'->0->>'src') AS image,
      published IS NOT NULL AS is_live, published IS NOT NULL AND draft = published AS same, updated_at, updated_by
    FROM cms_items WHERE kind = ${kind} ORDER BY position, id`;
  return rows.map((r) => {
    const d = { slug: r.slug ?? "", section: r.section ?? undefined };
    return {
      id: r.id,
      title: r.title ?? "",
      slug: r.slug ?? "",
      section: r.section,
      image: r.image,
      status: (!r.is_live ? "draft" : r.same ? "published" : "changed") as Status,
      updatedAt: r.updated_at,
      updatedBy: r.updated_by,
      path: ITEMS[kind].path(d),
    };
  });
}

export async function getItem(id: number) {
  const [r] = await sql<ItemRow[]>`SELECT * FROM cms_items WHERE id = ${id}`;
  if (!r) throw new ContentError("Not found.");
  return { ...r, status: status(r.draft, r.published), path: ITEMS[r.kind].path(r.draft) };
}

/** Same kind (and for projects, same section) may not share an address. */
async function checkSlug(kind: ItemKind, id: number | null, d: Json) {
  const clash = await sql`SELECT id FROM cms_items WHERE kind = ${kind} AND id <> ${id ?? 0}
    AND draft->>'slug' = ${String(d.slug)} AND (${kind} <> 'project' OR draft->>'section' = ${String(d.section ?? "")})`;
  if (kind === "custom" && RESERVED.includes(String(d.slug))) throw new ContentError("The site already uses this address.", [{ path: "slug", message: "Page address: the site already uses it. Pick another." }]);
  if (clash.length) throw new ContentError("Another one already uses this page address.", [{ path: "slug", message: "Page address: already used. Pick another." }]);
}

function check(kind: ItemKind, d: Json) {
  const problems = validate(ITEMS[kind].fields, d);
  if (problems.length) throw new ContentError("Some fields need attention.", problems);
}

export async function createItem(kind: ItemKind, data: Json | null, actor: string) {
  const d = { ...blankOf(ITEMS[kind].fields), ...(data ?? {}) } as Json;
  if (data) {
    check(kind, d);
    await checkSlug(kind, null, d);
  } else {
    d.slug = `new-${Date.now().toString(36)}`;
    if (kind === "culture") d.name = "New event";
    else if (kind === "custom") { d.title = "New page"; d.sections = [{ type: "hero", heading: "New page", text: "", media: null, buttonText: "", buttonLink: "", background: "forest" }]; }
    else d.title = `New ${ITEMS[kind].label.toLowerCase()}`;
  }
  // New items go first, as editors expect to find them at the top.
  const [r] = await sql<{ id: number }[]>`
    INSERT INTO cms_items (kind, position, draft, updated_by)
    VALUES (${kind}, (SELECT coalesce(min(position), 0) - 1 FROM cms_items WHERE kind = ${kind}), ${sql.json(d as never)}, ${actor}) RETURNING id`;
  await log(actor, "created", itemName(kind, d), "draft");
  return r.id;
}

export async function saveItem(id: number, data: Json, actor: string) {
  const it = await getItem(id);
  // Keys the form does not know (old data) survive a save.
  const d = { ...it.draft, ...data };
  check(it.kind, d);
  await checkSlug(it.kind, id, d);
  await sql`UPDATE cms_items SET draft = ${sql.json(d as never)}, updated_at = now(), updated_by = ${actor} WHERE id = ${id}`;
  await log(actor, "saved a draft of", itemName(it.kind, d));
}

export async function publishItem(id: number, actor: string) {
  const it = await getItem(id);
  check(it.kind, it.draft);
  await sql`UPDATE cms_items SET published = draft, published_at = now(), updated_by = ${actor} WHERE id = ${id}`;
  await log(actor, "published", itemName(it.kind, it.draft));
}

export async function unpublishItem(id: number, actor: string) {
  const it = await getItem(id);
  await sql`UPDATE cms_items SET published = NULL, updated_by = ${actor} WHERE id = ${id}`;
  await log(actor, "took off the site", itemName(it.kind, it.draft));
}

export async function discardItem(id: number, actor: string) {
  const it = await getItem(id);
  if (!it.published) throw new ContentError("This was never published, so there is nothing to go back to.");
  await sql`UPDATE cms_items SET draft = published, updated_by = ${actor} WHERE id = ${id}`;
  await log(actor, "discarded the changes to", itemName(it.kind, it.draft));
}

export async function deleteItem(id: number, actor: string) {
  const it = await getItem(id);
  await sql`DELETE FROM cms_items WHERE id = ${id}`;
  await log(actor, "deleted", itemName(it.kind, it.draft));
}

export async function reorder(kind: ItemKind, ids: number[], actor: string) {
  await sql.begin(async (tx) => {
    for (const [i, id] of ids.entries()) await tx`UPDATE cms_items SET position = ${i} WHERE id = ${id} AND kind = ${kind}`;
  });
  await log(actor, "reordered", ITEMS[kind].plural);
}

// ---------- Fixed pages ----------

type PageRow = { key: string; draft: Json; published: Json | null; updated_at: Date | null; updated_by: string | null };

export async function getPageRow(key: PageId) {
  if (!(key in PAGE_FIELDS)) throw new ContentError("Not found.");
  const [r] = await sql<PageRow[]>`SELECT * FROM cms_pages WHERE key = ${key}`;
  // Never saved: start from the original content, which is what the site shows.
  const original = key === "seo" ? { pages: [] } : (CONTENT[key as PageKey] as unknown as Json);
  const row = r ?? { key, draft: original, published: original, updated_at: null, updated_by: null };
  return { ...row, status: status(row.draft, row.published) };
}

export async function listPages() {
  const rows = await sql<PageRow[]>`SELECT * FROM cms_pages`;
  return (Object.keys(PAGE_FIELDS) as PageId[]).map((key) => {
    const r = rows.find((x) => x.key === key);
    return { key, status: r ? status(r.draft, r.published) : ("published" as Status), updatedAt: r?.updated_at ?? null, updatedBy: r?.updated_by ?? null };
  });
}

export async function savePage(key: PageId, data: Json, actor: string) {
  const row = await getPageRow(key);
  const d = { ...row.draft, ...data };
  const problems = validate(PAGE_FIELDS[key], d);
  if (problems.length) throw new ContentError("Some fields need attention.", problems);
  await sql`INSERT INTO cms_pages (key, draft, published, updated_at, updated_by)
    VALUES (${key}, ${sql.json(d as never)}, ${row.published ? sql.json(row.published as never) : null}, now(), ${actor})
    ON CONFLICT (key) DO UPDATE SET draft = EXCLUDED.draft, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await log(actor, "saved a draft of", `page "${key}"`);
}

export async function publishPage(key: PageId, actor: string) {
  const row = await getPageRow(key);
  const problems = validate(PAGE_FIELDS[key], row.draft);
  if (problems.length) throw new ContentError("Some fields need attention.", problems);
  await sql`INSERT INTO cms_pages (key, draft, published, published_at, updated_by) VALUES (${key}, ${sql.json(row.draft as never)}, ${sql.json(row.draft as never)}, now(), ${actor})
    ON CONFLICT (key) DO UPDATE SET published = cms_pages.draft, published_at = now(), updated_by = EXCLUDED.updated_by`;
  await log(actor, "published", `page "${key}"`);
}

export async function discardPage(key: PageId, actor: string) {
  const row = await getPageRow(key);
  if (!row.published) throw new ContentError("Nothing published to go back to.");
  await sql`UPDATE cms_pages SET draft = published, updated_by = ${actor} WHERE key = ${key}`;
  await log(actor, "discarded the changes to", `page "${key}"`);
}

/** Everything with unpublished changes, for the dashboard (and for Claude to report). */
export async function pending() {
  const items = await sql<{ id: number; kind: ItemKind; draft: Json; published: Json | null; updated_by: string | null; updated_at: Date }[]>`
    SELECT id, kind, draft, published, updated_by, updated_at FROM cms_items WHERE published IS NULL OR draft <> published ORDER BY updated_at DESC`;
  const pages = await sql<{ key: PageId; updated_by: string | null; updated_at: Date }[]>`
    SELECT key, updated_by, updated_at FROM cms_pages WHERE published IS NULL OR draft <> published ORDER BY updated_at DESC`;
  return [
    ...items.map((i) => ({ type: i.kind, id: String(i.id), name: String(i.draft[ITEMS[i.kind].title] ?? ""), status: status(i.draft, i.published), by: i.updated_by, at: i.updated_at })),
    ...pages.map((p) => ({ type: "page" as const, id: p.key, name: p.key, status: "changed" as Status, by: p.updated_by, at: p.updated_at })),
  ];
}
