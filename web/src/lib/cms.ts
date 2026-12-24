import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { connected, sql } from "@/server/db";
import { BLOGS, type Blog } from "@/content/blogs";
import { CULTURE, type CultureEvent } from "@/content/culture";
import { pages } from "@/content/pages";
import { CLIENT_LOGOS } from "@/content/clientLogos";
import { CONTENT, type Content, type PageKey } from "@/content/site-content";
import { PROJECTS, type Project, type Section } from "@/content/projects";
import type { ItemKind } from "@/server/schema";

/**
 * Every content read of the public site. With DATABASE_URL set it reads the CMS tables (cms_*),
 * otherwise the JSON exported from Framer (src/content/cms), so the site also runs without a database.
 * Visitors get the published version; the CMS preview (Next draft mode) gets the drafts.
 * Results stay cached until something is published (the CMS calls revalidateTag(CMS_TAG)).
 */
export const CMS_TAG = "cms";

type Row = { id: number; data: Record<string, unknown> };

async function items(kind: ItemKind): Promise<Row[]> {
  const draft = (await draftMode()).isEnabled;
  const rows = await sql<{ id: number; draft: Record<string, unknown>; published: Record<string, unknown> | null }[]>`
    SELECT id, draft, published FROM cms_items WHERE kind = ${kind} ORDER BY position, id`;
  return rows.flatMap((r) => {
    const data = draft ? r.draft : r.published;
    return data ? [{ id: r.id, data }] : [];
  });
}

async function page(key: string): Promise<Record<string, unknown> | null> {
  const draft = (await draftMode()).isEnabled;
  const [r] = await sql<{ draft: Record<string, unknown>; published: Record<string, unknown> | null }[]>`
    SELECT draft, published FROM cms_pages WHERE key = ${key}`;
  return (r && (draft ? r.draft : r.published)) ?? null;
}

const as = <T,>(r: Row) => ({ ...r.data, id: String(r.id) }) as T;

export async function getProjects(section: Section): Promise<Project[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return PROJECTS.filter((p) => p.section === section);
  return (await items("project")).map((r) => as<Project>(r)).filter((p) => p.section === section);
}

export async function getPosts(): Promise<Blog[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return BLOGS;
  return (await items("post")).map((r) => {
    const b = as<Blog & { date: unknown }>(r);
    return { ...b, date: Date.parse(String(b.date)) };
  });
}

export async function getCulture(): Promise<CultureEvent[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return CULTURE;
  return (await items("culture")).map((r) => as<CultureEvent>(r));
}

/** Content of a fixed page (or the site settings). Never published yet: the original content. */
export async function getPage<K extends PageKey>(key: K): Promise<Content[K]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return CONTENT[key];
  return ((await page(key)) as Content[K] | null) ?? CONTENT[key];
}

/** A page built from sections in the CMS. */
export type CustomPage = { id: string; title: string; slug: string; description?: string; theme?: string; sections: unknown[]; seo?: SeoData };

export async function getCustomPages(): Promise<CustomPage[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return [];
  return (await items("custom")).map((r) => as<CustomPage>(r));
}

/** Extra sections added below the original content of a fixed page. */
export async function getSections(key: PageKey): Promise<unknown[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return [];
  const p = (await page(key)) as { sections?: unknown[] } | null;
  return Array.isArray(p?.sections) ? p.sections : [];
}

export type ClientLogo = { name: string; src: string; bg: string; w: number; h: number; contain: boolean };

export async function getClientLogos(): Promise<ClientLogo[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return [...CLIENT_LOGOS];
  const who = (await page("who")) as { clients?: (Omit<ClientLogo, "src"> & { logo: { src: string } | null })[] } | null;
  if (!who?.clients) return [...CLIENT_LOGOS];
  return who.clients.flatMap(({ logo, ...c }) => (logo ? [{ ...c, src: logo.src }] : []));
}

export type Seo = { path: string; title: string; description: string; ogImage: string };
type SeoData = { title?: string; description?: string; image?: { src: string } | null } | undefined;

const seoRow = (path: string, seo: SeoData, name = "", text = ""): Seo => ({
  path,
  title: seo?.title || `${name} - The Vivid View`,
  description: seo?.description || text,
  ogImage: seo?.image?.src ?? "",
});

/** Title, description and share image of every page (drives <head> and the sitemap). */
export async function getSeo(): Promise<Seo[]> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  if (!connected) return pages;
  const [fixed, projects, posts, culture, custom] = await Promise.all([page("seo"), items("project"), items("post"), items("culture"), items("custom")]);
  const d = (r: Row) => r.data as { slug: string; section?: string; title?: string; name?: string; description?: string; seo?: SeoData };
  return [
    ...(((fixed as { pages?: (SeoData & { path: string })[] } | null)?.pages ?? []).map((p) => seoRow(p.path, p))),
    ...projects.map(d).map((p) => seoRow(`/${p.section}/${p.slug}`, p.seo, p.title)),
    ...posts.map(d).map((p) => seoRow(`/blogs/${p.slug}`, p.seo, p.title, p.description ?? "")),
    ...culture.map(d).map((p) => seoRow(`/company-culture/${p.slug}`, p.seo, p.name)),
    ...custom.map(d).map((p) => seoRow(`/${p.slug}`, p.seo, p.title, p.description ?? "")),
  ];
}
