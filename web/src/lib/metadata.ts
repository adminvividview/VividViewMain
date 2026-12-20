import type { Metadata } from "next";
import { getSeo } from "@/lib/cms";
import { media } from "@/lib/media";

/** Metadata exactly as on the live page (title, description, canonical, OG/Twitter image). */
export async function metaFor(path: string): Promise<Metadata> {
  const p = (await getSeo()).find((x) => x.path === decodeURIComponent(path));
  if (!p) return {};
  const images = p.ogImage ? [media(p.ogImage)] : undefined;
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: path },
    openGraph: { title: p.title, description: p.description, images, type: "website" },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images },
  };
}
