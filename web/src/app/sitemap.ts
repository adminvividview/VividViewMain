import type { MetadataRoute } from "next";
import { getSeo } from "@/lib/cms";
import { site } from "@/content/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getSeo()).map((p) => ({ url: `${site.url}${p.path === "/" ? "/" : p.path}` }));
}
