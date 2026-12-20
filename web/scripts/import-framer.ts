/**
 * One-off: fills an EMPTY Payload database with the content exported from Framer.
 * Run: npm run cms:import   (never overwrites: stops if projects already exist)
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { toLexical } from "../src/cms/richText";
import { BLOGS } from "../src/content/blogs";
import { CULTURE } from "../src/content/culture";
import { CLIENT_LOGOS } from "../src/content/clientLogos";
import { CONTENT, type Img, type PageKey } from "../src/content/site-content";
import { pages } from "../src/content/pages";
import { PROJECTS, type CmsImage, type RichText } from "../src/content/projects";

const ARCHIVE = path.resolve(process.env.MEDIA_ROOT ?? "../media-archive");
const context = { skipRefresh: true };
const payload = await getPayload({ config });

if ((await payload.count({ collection: "projects" })).totalDocs) {
  console.error("Projects already exist. Import only runs on an empty database.");
  process.exit(1);
}

const ids = new Map<string, number>();
const fileOf = (src: string) => src.split("?")[0].split("/").pop()!;
const archived = (src: string) => [path.join(ARCHIVE, "images"), path.join(ARCHIVE, "videos"), path.resolve("public/svg")].map((d) => path.join(d, fileOf(src))).find((f) => existsSync(f));

async function upload(src: string, alt: string) {
  const name = fileOf(src);
  const known = ids.get(name);
  if (known) return known;
  const filePath = archived(src);
  if (!filePath) throw new Error(`Not in media archive: ${src}`);
  const doc = await payload.create({ collection: "media", data: { alt }, filePath, context });
  ids.set(name, doc.id);
  if (ids.size % 50 === 0) console.log(`  ${ids.size} files`);
  return doc.id;
}
const one = async (i: CmsImage | null, alt: string) => (i ? upload(i.src, i.alt || alt) : undefined);
async function many(list: string[], alt: string) {
  const out: number[] = [];
  for (const src of list) out.push(await upload(src, alt));
  return out;
}
async function rich(value: RichText, alt: string) {
  for (const n of (value ?? []).slice(1) as [number, string, Record<string, string>][]) if (n[1] === "img") await upload(n[2].src, n[2].alt || alt);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return toLexical(value, (src) => ids.get(fileOf(src))!) as any;
}

const filters = new Map<string, number>();
async function filter(name: string) {
  if (!filters.has(name)) filters.set(name, (await payload.create({ collection: "filters", data: { name }, context })).id);
  return filters.get(name)!;
}

/** Original page content → Payload data: media uploaded, rich text to Lexical, filter names to ids. */
async function toPayload(v: unknown, key = ""): Promise<unknown> {
  if (Array.isArray(v)) {
    if (v[0] === 1) return rich(v, "");
    const out: unknown[] = [];
    for (const row of v) out.push(await toPayload(row));
    return out;
  }
  if (key === "filter") return v ? filter(String(v)) : undefined;
  if (!v || typeof v !== "object") return v;
  if ("src" in v) return upload((v as Img).src, (v as Img).alt ?? "");
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v)) out[k] = await toPayload(x, k);
  return out;
}

const used = new Set<string>();
async function seo(p: string) {
  const m = pages.find((x) => x.path === p);
  if (!m) throw new Error(`No SEO data for ${p}`);
  used.add(p);
  if (m.ogImage && !archived(m.ogImage)) console.warn(`  share image not archived: ${p}`);
  return { title: m.title, description: m.description, image: m.ogImage && archived(m.ogImage) ? await upload(m.ogImage, m.title) : undefined };
}

for (const p of PROJECTS) {
  await payload.create({
    collection: "projects",
    context,
    data: {
      _status: "published",
      title: p.title,
      section: p.section,
      slug: p.slug,
      category: p.category,
      industry: p.industry,
      filter: p.filter ? await filter(p.filter) : undefined,
      year: p.year,
      link: p.link,
      heroImage: await one(p.heroImage, p.title),
      mobileImage: await one(p.mobileImage, p.title),
      logo: await one(p.logo, `${p.title} logo`),
      designSystem: await one(p.designSystem, p.title),
      typography: await one(p.typography, p.title),
      gallery: await many(p.gallery.map((g) => g.src), p.title),
      videos: await many(p.videos, p.title),
      overview: await rich(p.overview, p.title),
      goals: await rich(p.goals, p.title),
      challenges: await rich(p.challenges, p.title),
      seo: await seo(`/${p.section}/${p.slug}`),
    },
  });
}
console.log(`${PROJECTS.length} projects`);

for (const b of BLOGS) {
  await payload.create({
    collection: "posts",
    context,
    data: {
      _status: "published",
      title: b.title,
      slug: b.slug,
      author: b.author,
      date: new Date(b.date).toISOString(),
      description: b.description,
      placement: ({ main: "main", f: "featured", a: "latest" } as const)[b.filter],
      image: await one(b.image, b.title),
      content: await rich(b.content, b.title),
      content2: await rich(b.content2, b.title),
      seo: await seo(`/blogs/${b.slug}`),
    },
  });
}
console.log(`${BLOGS.length} posts`);

for (const e of CULTURE) {
  await payload.create({
    collection: "culture",
    context,
    data: {
      _status: "published",
      name: e.name,
      slug: e.slug,
      content: await rich(e.content, e.name),
      images: await many(e.images.map((i) => i.src), e.name),
      seo: await seo(`/company-culture/${e.slug}`),
    },
  });
}
console.log(`${CULTURE.length} culture events`);

for (const key of Object.keys(CONTENT) as PageKey[]) {
  const data = (await toPayload(CONTENT[key])) as Record<string, unknown>;
  if (key === "who") {
    data.clients = [];
    for (const { src, ...logo } of CLIENT_LOGOS) (data.clients as unknown[]).push({ ...logo, logo: await upload(src, logo.name) });
  }
  await payload.updateGlobal({ slug: key as "home", data: { ...data, _status: "published" }, context }).catch((e) => {
    console.error(key, JSON.stringify(e.data?.errors ?? String(e)));
    process.exit(1);
  });
}
console.log(`${Object.keys(CONTENT).length} editable pages`);

const rest = pages.filter((p) => !used.has(p.path));
for (const p of rest) await payload.create({ collection: "page-seo", context, data: { path: p.path, seo: await seo(p.path) } });
console.log(`${rest.length} fixed pages, ${ids.size} media files. Done.`);
process.exit(0);
