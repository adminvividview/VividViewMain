import type { Metadata } from "next";
import { pageByPath } from "@/content/pages";

/** Metadata exactly as on the live page (title, description, canonical, OG/Twitter image). */
export function metaFor(path: string): Metadata {
  const p = pageByPath(path);
  if (!p) return {};
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: path },
    openGraph: { title: p.title, description: p.description, images: p.ogImage ? [p.ogImage] : undefined, type: "website" },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: p.ogImage ? [p.ogImage] : undefined },
  };
}
