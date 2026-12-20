import raw from "./cms/blogs.json";
import type { RichText } from "./projects";

export type Blog = {
  id: string;
  slug: string;
  title: string;
  image: { src: string; width: number; height: number } | null;
  author: string;
  /** ms since epoch (UTC midnight) */
  date: number;
  description: string;
  content: RichText | null;
  content2: RichText | null;
  /** Framer "filter" enum: main (hero card) · f (featured) · a (latest) */
  filter: "main" | "f" | "a";
};

type Raw = (typeof raw)[number] & { _other?: Record<string, string> };

/** All posts, in the order the live /blogs page lists them. */
export const BLOGS: Blog[] = (raw as Raw[]).map((b) => ({
  id: b.id,
  slug: Object.values(b._other ?? {})[0] ?? b.id,
  title: b.title,
  image: (b.image as Blog["image"]) ?? null,
  author: b.author ?? "",
  date: Number(b.date),
  description: b.description ?? "",
  content: (b.content as unknown as RichText) ?? null,
  content2: (b.content2 as unknown as RichText) ?? null,
  filter: (b.filter as Blog["filter"]) ?? "a",
}));

export const blogBySlug = (slug: string) => BLOGS.find((b) => b.slug === slug);

/** Framer date format used on the cards: M/D/YY (UTC). */
export function blogDate(ms: number) {
  const d = new Date(ms);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${String(d.getUTCFullYear()).slice(2)}`;
}
