/**
 * Content tool for Claude (and anyone at a terminal). It reads the site's content and saves changes
 * as DRAFTS in the CMS. It cannot publish, unpublish or delete: a person checks the preview in the CMS
 * (/admin) and presses Publish. Every change is logged with "Claude" as the author.
 *
 *   npm run content -- help
 *
 * Uses DATABASE_URL from .env.local, the same database as the CMS. Rich-text fields are read and
 * written as simple Markdown (paragraphs, ## headings, - lists, 1. lists, **bold**, *italic*, [links](url)).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import * as content from "@/server/content";
import { sql } from "@/server/db";
import { BLOCKS, ITEMS, PAGE_FIELDS, PAGE_LABELS, PAGE_PATHS, SECTIONS, type Field, type Fields, type ItemKind, type PageId } from "@/server/schema";
import { newKey, putFile, usesR2 } from "@/server/storage";

const ACTOR = process.env.CONTENT_ACTOR || "Claude";
const KINDS: Record<string, ItemKind> = { project: "project", projects: "project", post: "post", posts: "post", blog: "post", culture: "culture", custom: "custom", "new-page": "custom" };
type Json = Record<string, unknown>;

const out = (v: unknown) => console.log(typeof v === "string" ? v : JSON.stringify(v, null, 2));
class Usage extends Error {}
const kindOf = (k?: string) => {
  const kind = KINDS[k ?? ""];
  if (!kind) throw new Usage(`Say which kind: project, post, culture or custom (a new page) (got "${k ?? ""}").`);
  return kind;
};

// ---------- Rich text <-> Markdown ----------
// Stored form (from Framer): [1, ...nodes], node = [4, tag, attrs, ...children] | [5, text].

type Node = unknown[];
function toMd(v: unknown): string {
  if (!Array.isArray(v) || v[0] !== 1) return "";
  const inline = (n: unknown): string => {
    if (!Array.isArray(n)) return "";
    if (n[0] === 5) return String(n[1] ?? "");
    const [, tag, attrs, ...kids] = n as [4, string, Json | null, ...unknown[]];
    const inner = kids.map(inline).join("");
    if (tag === "strong" || tag === "b") return `**${inner}**`;
    if (tag === "em" || tag === "i") return `*${inner}*`;
    if (tag === "a") return `[${inner}](${attrs?.href ?? ""})`;
    if (tag === "br") return "  \n";
    if (tag === "img") return `![${attrs?.alt ?? ""}](${attrs?.src ?? ""})`;
    return inner;
  };
  const block = (n: unknown): string => {
    if (!Array.isArray(n) || n[0] !== 4) return inline(n);
    const [, tag, , ...kids] = n as [4, string, Json | null, ...unknown[]];
    const h = /^h([3-5])$/.exec(tag);
    if (h) return `${"#".repeat(Number(h[1]) - 1)} ${kids.map(inline).join("")}`; // the site's headings are h3 = "##"
    if (tag === "ul" || tag === "ol") return kids.map((li, i) => `${tag === "ul" ? "-" : `${i + 1}.`} ${(Array.isArray(li) ? (li as Node).slice(3) : []).map(inline).join("")}`).join("\n");
    return kids.map(inline).join("");
  };
  return v.slice(1).map(block).join("\n\n");
}

function fromMd(md: string): unknown[] | null {
  if (!md.trim()) return null;
  const text = (s: string): Node[] => {
    const nodes: Node[] = [];
    const re = /\*\*(.+?)\*\*|\*(.+?)\*|!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    for (const m of s.matchAll(re)) {
      if (m.index! > last) nodes.push([5, s.slice(last, m.index)]);
      if (m[1] !== undefined) nodes.push([4, "strong", null, ...text(m[1])]);
      else if (m[2] !== undefined) nodes.push([4, "em", null, ...text(m[2])]);
      else if (m[4] !== undefined) nodes.push([4, "img", { src: m[4], alt: m[3] }]);
      else {
        if (!/^(https?:|mailto:|tel:|\/)/i.test(m[6])) throw new Usage(`Link "${m[6]}" must start with https://, mailto:, tel: or /.`);
        nodes.push([4, "a", { href: m[6] }, ...text(m[5])]);
      }
      last = m.index! + m[0].length;
    }
    if (last < s.length) nodes.push([5, s.slice(last)]);
    return nodes;
  };
  const lines = (s: string) => s.split(/ {2}\n/).flatMap((part, i) => (i ? [[4, "br", null] as Node, ...text(part)] : text(part)));
  // Same shape as the site's own lists: li > p.
  const li = (s: string): Node => [4, "li", { "data-preset-tag": "p" }, [4, "p", null, ...text(s)]];
  const blocks = md.replace(/\r/g, "").trim().split(/\n\s*\n/).map((b): Node => {
    const h = /^(#{2,4}) +([\s\S]*)$/.exec(b);
    if (h) return [4, `h${h[1].length + 1}`, null, ...text(h[2].replace(/\n/g, " "))];
    const items = b.split("\n");
    if (items.every((l) => /^- /.test(l))) return [4, "ul", null, ...items.map((l) => li(l.slice(2)))];
    if (items.every((l) => /^\d+\. /.test(l))) return [4, "ol", null, ...items.map((l) => li(l.replace(/^\d+\. /, "")))];
    return [4, "p", null, ...lines(b)];
  });
  return [1, ...blocks];
}

/** Rich fields as Markdown for reading; everything else unchanged. */
function readable(fields: Fields, v: Json): Json {
  const r: Json = { ...v };
  for (const [k, f] of Object.entries(fields)) {
    if (f.t === "rich") r[k] = toMd(v[k]);
    else if (f.t === "group" && v[k]) r[k] = readable(f.fields, v[k] as Json);
    else if (f.t === "list" && Array.isArray(v[k])) r[k] = (v[k] as Json[]).map((x) => readable(f.fields, x));
    else if (f.t === "blocks" && Array.isArray(v[k])) r[k] = (v[k] as Json[]).map((b) => (BLOCKS[String(b.type)] ? readable(BLOCKS[String(b.type)].fields, b) : b));
  }
  return r;
}
/** Markdown strings back into the stored rich-text form. */
function storable(fields: Fields, v: Json): Json {
  const r: Json = { ...v };
  for (const [k, f] of Object.entries(fields)) {
    if (!(k in v)) continue;
    if (f.t === "rich" && typeof v[k] === "string") r[k] = fromMd(v[k] as string);
    else if (f.t === "group" && v[k] && typeof v[k] === "object") r[k] = storable(f.fields, v[k] as Json);
    else if (f.t === "list" && Array.isArray(v[k])) r[k] = (v[k] as Json[]).map((x) => storable(f.fields, x));
    else if (f.t === "blocks" && Array.isArray(v[k])) r[k] = (v[k] as Json[]).map((b) => (BLOCKS[String(b.type)] ? storable(BLOCKS[String(b.type)].fields, b) : b));
  }
  return r;
}

// ---------- Field descriptions ----------

function describe(fields: Fields, indent = ""): string {
  return Object.entries(fields).map(([k, f]: [string, Field]) => {
    const opt = "optional" in f && f.optional ? ", optional" : "";
    let type: string = f.t;
    if (f.t === "text" && f.options) type = `one of ${Object.keys(f.options).map((o) => JSON.stringify(o)).join(" | ")}`;
    if (f.t === "text" && f.area) type = "text (several lines)";
    if (f.t === "rich") type = "rich text (write Markdown)";
    if (f.t === "image") type = `${f.accept === "video" ? "video" : "image"} {src, alt, width, height} (from "media add")`;
    if (f.t === "images") type = "list of images {src, alt, width, height}";
    if (f.t === "videos") type = "list of video src strings";
    if (f.t === "date") type = "date YYYY-MM-DD";
    if (f.t === "text" && f.check) type += ` (${f.check})`;
    let line = `${indent}${k}: ${type}${opt}  — ${f.label}${f.help ? `. ${f.help}` : ""}`;
    if (f.t === "group") line += "\n" + describe(f.fields, indent + "  ");
    if (f.t === "blocks") line = `${indent}${k}: sections${opt}  — ${f.label}. A list of { "type": ..., ...its fields }. Types:\n` +
      Object.entries(BLOCKS).map(([t, b]) => `${indent}  type "${t}" (${b.label}: ${b.about})\n${describe(b.fields, indent + "    ")}`).join("\n");
    if (f.t === "list") line = `${indent}${k}: list${f.max ? ` (max ${f.max})` : ""}${opt}  — ${f.label}${f.help ? `. ${f.help}` : ""}. Each row:\n` + describe(f.fields, indent + "  ");
    return line;
  }).join("\n");
}

// ---------- Lookups ----------

async function findItem(kind: ItemKind, ref: string | undefined) {
  if (!ref) throw new Usage("Give the id or the page address (slug).");
  if (/^\d+$/.test(ref)) {
    const it = await content.getItem(Number(ref));
    if (it.kind !== kind) throw new Usage(`#${ref} is a ${it.kind}, not a ${kind}.`);
    return it;
  }
  const rows = await sql<{ id: number }[]>`SELECT id FROM cms_items WHERE kind = ${kind} AND draft->>'slug' = ${ref}`;
  if (!rows.length) throw new Usage(`No ${kind} with the address "${ref}". Try: npm run content -- list ${kind}`);
  if (rows.length > 1) throw new Usage(`Several ${kind}s use "${ref}" (different sections). Use the id: ${rows.map((r) => r.id).join(", ")}`);
  return content.getItem(rows[0].id);
}
const pageOf = (key?: string) => {
  if (!key || !(key in PAGE_FIELDS)) throw new Usage(`Unknown page "${key ?? ""}". Pages: ${Object.keys(PAGE_FIELDS).join(", ")}`);
  return key as PageId;
};
async function readJson(file?: string): Promise<Json> {
  if (!file) throw new Usage('Give a JSON file with the fields to change, or "-" to read it from stdin.');
  let raw: string;
  if (file === "-") { const chunks: Buffer[] = []; for await (const c of process.stdin) chunks.push(c as Buffer); raw = Buffer.concat(chunks).toString("utf8"); }
  else raw = await readFile(file, "utf8");
  const v = JSON.parse(raw.replace(/^\uFEFF/, ""));
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Usage("The JSON must be an object of field: value.");
  return v as Json;
}
const preview = (p: string) => `Saved as a DRAFT (not on the website). Check it in the CMS: /admin → Dashboard, or preview ${p}, then press Publish.`;

// ---------- Images ----------

function imageSize(b: Buffer): { width: number; height: number } | null {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const t = b.toString("ascii", 12, 16);
    if (t === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (t === "VP8L") { const n = b.readUInt32LE(21); return { width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1 }; }
    if (t === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm" };

// ---------- Commands ----------

const HELP = `Content tool. Changes are saved as DRAFTS; a person publishes them in the CMS at /admin.

  npm run content -- status                      what is waiting to be published
  npm run content -- fields <project|post|culture|page KEY>   the fields and what they accept
  npm run content -- list <project|post|culture|custom> [section]
  npm run content -- pages                       the fixed pages and their keys
  npm run content -- get <project|post|culture|custom> <id|slug>     current draft (rich text as Markdown)
  npm run content -- get page <key>
  npm run content -- new <project|post|culture|custom> <file.json|->  create a draft
  npm run content -- save <project|post|culture|custom> <id|slug> <file.json|->  change fields of a draft
  npm run content -- save page <key> <file.json|->
  npm run content -- media add <file> ["description"]   upload; prints the value to put in an image field
  npm run content -- media list [search]

"save" only changes the fields in the JSON; everything else stays. Lists (gallery, rows) are replaced
as a whole, so send the full list. Sections: ${Object.keys(SECTIONS).join(", ")}.`;

async function main(args: string[]) {
  const [cmd, a, b, c] = args;
  switch (cmd) {
    case undefined: case "help": case "--help": return out(HELP);

    case "status": {
      const p = await content.pending();
      if (!p.length) return out("Nothing waiting: everything is published.");
      return out(p.map((x) => `${x.status === "draft" ? "NEW    " : "CHANGED"}  ${x.type === "page" ? `page ${x.id}` : `${x.type} #${x.id} "${x.name}"`}  (${x.by ?? "?"}, ${new Date(x.at).toLocaleString("en-IN")})`).join("\n"));
    }

    case "fields": {
      if (a === "page") { const k = pageOf(b); return out(`${PAGE_LABELS[k]} (${PAGE_PATHS[k]})\n${describe(PAGE_FIELDS[k])}`); }
      const k = kindOf(a);
      return out(`${ITEMS[k].label}\n${describe(ITEMS[k].fields)}`);
    }

    case "list": {
      const k = kindOf(a);
      const rows = (await content.listItems(k)).filter((r) => !b || r.section === b);
      return out(rows.map((r) => `#${r.id}  ${r.status.padEnd(9)}  ${r.path}  "${r.title}"`).join("\n") || "None.");
    }

    case "pages":
      return out((await content.listPages()).map((p) => `${p.key.padEnd(10)} ${p.status.padEnd(9)} ${PAGE_PATHS[p.key]}  ${PAGE_LABELS[p.key]}`).join("\n"));

    case "get": {
      if (a === "page") {
        const k = pageOf(b);
        const r = await content.getPageRow(k);
        return out({ page: k, status: r.status, path: PAGE_PATHS[k], draft: readable(PAGE_FIELDS[k], r.draft) });
      }
      const k = kindOf(a);
      const it = await findItem(k, b);
      return out({ id: it.id, kind: k, status: it.status, path: it.path, draft: readable(ITEMS[k].fields, it.draft) });
    }

    case "new": {
      const k = kindOf(a);
      const data = storable(ITEMS[k].fields, await readJson(b));
      const id = await content.createItem(k, data, ACTOR);
      const it = await content.getItem(id);
      return out(`Created ${k} #${id} at ${it.path}. ${preview(it.path)}`);
    }

    case "save": {
      if (a === "page") {
        const k = pageOf(b);
        await content.savePage(k, storable(PAGE_FIELDS[k], await readJson(c)), ACTOR);
        return out(`Page "${k}": ${preview(PAGE_PATHS[k])}`);
      }
      const k = kindOf(a);
      const it = await findItem(k, b);
      await content.saveItem(it.id, storable(ITEMS[k].fields, await readJson(c)), ACTOR);
      const now = await content.getItem(it.id);
      return out(`${ITEMS[k].label} #${it.id}: ${preview(now.path)}`);
    }

    case "media": {
      if (a === "list") {
        const q = `%${b ?? ""}%`;
        const rows = await sql<{ key: string; mime: string; width: number | null; height: number | null; alt: string }[]>`
          SELECT key, mime, width, height, alt FROM cms_media WHERE alt ILIKE ${q} OR key ILIKE ${q} ORDER BY created_at DESC LIMIT 100`;
        return out(rows.map((m) => `/files/${m.key}  ${m.mime}  ${m.width ?? "?"}x${m.height ?? "?"}  "${m.alt}"`).join("\n") || "None.");
      }
      if (a === "add") {
        if (!b) throw new Usage("Give the file to upload.");
        const type = MIME[path.extname(b).toLowerCase()];
        if (!type) throw new Usage("Only JPG, PNG, WebP, AVIF, GIF, SVG, MP4 and WebM.");
        const buf = await readFile(b);
        if (buf.length > (type.startsWith("video/") ? 300 : 25) * 1024 * 1024) throw new Usage("Too big: images up to 25 MB, videos up to 300 MB.");
        const size = type.startsWith("image/") ? imageSize(buf) : null;
        const key = newKey(path.basename(b));
        await putFile(key, buf, type);
        await sql`INSERT INTO cms_media (key, mime, size, width, height, alt, created_by)
          VALUES (${key}, ${type}, ${buf.length}, ${size?.width ?? null}, ${size?.height ?? null}, ${c ?? ""}, ${ACTOR})`;
        await sql`INSERT INTO cms_activity (actor, action, target) VALUES (${ACTOR}, 'uploaded', ${key})`;
        const src = `/files/${key}`;
        console.error(`Uploaded to ${usesR2 ? "Cloudflare R2" : "this computer (R2 not set up yet: the live site will not see it)"}.`);
        return out(type.startsWith("video/") ? { src } : { src, alt: c ?? "", width: size?.width ?? 0, height: size?.height ?? 0 });
      }
      throw new Usage('Use "media add <file>" or "media list".');
    }

    case "publish": case "unpublish": case "delete":
      throw new Usage("This tool only saves drafts. Publishing and deleting are done by a person in the CMS at /admin.");

    default:
      throw new Usage(`Unknown command "${cmd}".\n\n${HELP}`);
  }
}

main(process.argv.slice(2))
  .then(() => sql.end())
  .catch(async (e) => {
    if (e instanceof content.ContentError) {
      console.error(`Not saved: ${e.message}`);
      for (const p of e.problems ?? []) console.error(`  ${p.path}: ${p.message}`);
    } else if (e instanceof Usage || e instanceof SyntaxError) console.error(e.message);
    else console.error(e);
    await sql.end();
    process.exit(1);
  });
