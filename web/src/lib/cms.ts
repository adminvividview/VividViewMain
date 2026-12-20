import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { fromLexical } from "@/cms/richText";
import { CMS_TAG } from "@/cms/shared";
import { BLOGS, type Blog } from "@/content/blogs";
import { CULTURE, type CultureEvent } from "@/content/culture";
import { pages } from "@/content/pages";
import { CLIENT_LOGOS } from "@/content/clientLogos";
import { CONTENT, type Content, type PageKey } from "@/content/site-content";
import { PROJECTS, type Project, type Section } from "@/content/projects";
import type { Media } from "@/payload-types";

/**
 * Every content read of the public site. With DATABASE_URL set it reads Payload, otherwise the
 * JSON exported from Framer (src/content/cms), so the site also runs without a database.
 * Results stay cached until an editor publishes (see refreshAfterChange in src/cms/shared.ts).
 */
const connected = Boolean(process.env.DATABASE_URL);
const published = { _status: { equals: "published" } } as const;
const all = { where: published, sort: "_order", limit: 0, pagination: false, depth: 1 } as const;

type Ref = number | Media | null | undefined;
type Img = { src: string; alt?: string; width: number; height: number };

const img = (m: Ref): Img | null =>
  m && typeof m === "object" && m.url ? { src: m.url, alt: m.alt ?? undefined, width: m.width ?? 0, height: m.height ?? 0 } : null;
const imgs = (l: Ref[] | null | undefined) => (l ?? []).map(img).filter((x): x is Img => x !== null);

export async function getProjects(section: Section): Promise<Project[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return PROJECTS.filter((p) => p.section === section);
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "projects", ...all, where: { and: [published, { section: { equals: section } }] } });
  return docs.map((d) => ({
    id: String(d.id),
    section,
    slug: d.slug,
    title: d.title,
    category: d.category ?? "",
    industry: d.industry ?? "",
    filter: typeof d.filter === "object" ? (d.filter?.name ?? null) : null,
    year: d.year ?? null,
    link: d.link ?? null,
    heroImage: img(d.heroImage),
    mobileImage: img(d.mobileImage),
    logo: img(d.logo),
    designSystem: img(d.designSystem),
    typography: img(d.typography),
    gallery: imgs(d.gallery),
    videos: imgs(d.videos).map((v) => v.src),
    overview: fromLexical(d.overview),
    goals: fromLexical(d.goals),
    challenges: fromLexical(d.challenges),
  }));
}

export async function getPosts(): Promise<Blog[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return BLOGS;
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "posts", ...all });
  return docs.map((d) => ({
    id: String(d.id),
    slug: d.slug,
    title: d.title,
    image: img(d.image),
    author: d.author ?? "",
    date: Date.parse(d.date),
    description: d.description ?? "",
    content: fromLexical(d.content),
    content2: fromLexical(d.content2),
    filter: ({ main: "main", featured: "f", latest: "a" } as const)[d.placement],
  }));
}

export async function getCulture(): Promise<CultureEvent[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return CULTURE;
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "culture", ...all });
  return docs.map((d) => ({ id: String(d.id), slug: d.slug, name: d.name, content: fromLexical(d.content), images: imgs(d.images) }));
}

/** Payload data → the shape of the original content: media to { src }, Lexical to compact rich text. */
function shape(def: unknown, v: unknown): unknown {
  if (Array.isArray(def)) {
    if (def[0] === 1) return fromLexical(v);
    return (Array.isArray(v) ? v : []).map((row) => shape(def[0], row)).filter((row) => row !== null);
  }
  if (v && typeof v === "object" && "url" in v && "mimeType" in v) return img(v as Media);
  if (v && typeof v === "object" && "name" in v && typeof def === "string") return v.name; // project filter
  if (def && typeof def === "object" && !("src" in def)) return Object.fromEntries(Object.entries(def).map(([k, d]) => [k, shape(d, (v as Record<string, unknown> | null)?.[k])]));
  if (def === null || typeof def === "object") return typeof v === "number" && def === null ? v : null;
  return v ?? (typeof def === "string" ? "" : def);
}

/** Content of a fixed page (or the site settings). */
export async function getPage<K extends PageKey>(key: K): Promise<Content[K]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return CONTENT[key];
  const payload = await getPayload({ config });
  const doc = await payload.findGlobal({ slug: key as "home", depth: 1 });
  // Never saved yet: keep showing the original content.
  return doc.createdAt ? (shape(CONTENT[key], doc) as Content[K]) : CONTENT[key];
}

export type ClientLogo = { name: string; src: string; bg: string; w: number; h: number; contain: boolean };

export async function getClientLogos(): Promise<ClientLogo[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return [...CLIENT_LOGOS];
  const payload = await getPayload({ config });
  const doc = await payload.findGlobal({ slug: "who", depth: 1 });
  if (!doc.createdAt) return [...CLIENT_LOGOS];
  return (doc.clients ?? []).flatMap((c) => {
    const logo = img(c.logo);
    return logo ? [{ name: c.name, src: logo.src, bg: c.bg, w: c.w, h: c.h, contain: Boolean(c.contain) }] : [];
  });
}

export type Seo = { path: string; title: string; description: string; ogImage: string };
type SeoGroup = { title?: string | null; description?: string | null; image?: Ref } | undefined;

const seoRow = (path: string, seo: SeoGroup, name = "", text = ""): Seo => ({
  path,
  title: seo?.title || `${name} - The Vivid View`,
  description: seo?.description || text,
  ogImage: img(seo?.image)?.src ?? "",
});

/** Title, description and share image of every page (drives <head> and the sitemap). */
export async function getSeo(): Promise<Seo[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return pages;
  const payload = await getPayload({ config });
  const [fixed, projects, posts, culture] = await Promise.all([
    payload.find({ collection: "page-seo", limit: 0, pagination: false, depth: 1, sort: "id" }),
    payload.find({ collection: "projects", ...all, select: { slug: true, section: true, title: true, seo: true } }),
    payload.find({ collection: "posts", ...all, select: { slug: true, title: true, description: true, seo: true } }),
    payload.find({ collection: "culture", ...all, select: { slug: true, name: true, seo: true } }),
  ]);
  return [
    ...fixed.docs.map((d) => seoRow(d.path, d.seo)),
    ...projects.docs.map((d) => seoRow(`/${d.section}/${d.slug}`, d.seo, d.title)),
    ...posts.docs.map((d) => seoRow(`/blogs/${d.slug}`, d.seo, d.title, d.description ?? "")),
    ...culture.docs.map((d) => seoRow(`/company-culture/${d.slug}`, d.seo, d.name)),
  ];
}
