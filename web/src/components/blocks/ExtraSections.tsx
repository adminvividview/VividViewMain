import type { PageKey } from "@/content/site-content";
import { getSections } from "@/lib/cms";
import { Blocks } from "./Blocks";

/** Sections added in the CMS below a fixed page's own content (CMS > Pages > the page > Extra sections). */
export async function ExtraSections({ page }: { page: PageKey }) {
  return <Blocks value={await getSections(page)} />;
}
