import { NextResponse, type NextRequest } from "next/server";

/**
 * Real 404 status for unknown project, blog, culture and CMS-page addresses. Those pages are streamed, so by
 * the time they know the item is missing the 200 has already been sent. The sitemap (cached, and
 * refreshed on every publish) lists every address that exists.
 */
export const config = {
  matcher: [
    "/:section(branding|digital-marketing|media-production|website-development|blogs|company-culture)/:slug",
    // Pages made in the CMS live at the top level. The site's own top-level pages and files are left out.
    "/:page((?!admin$|api$|files$|media$|svg$|lottie$|fonts$|_next$|_missing$|blogs$|branding$|company-culture$|digital-marketing$|media-production$|website-development$|our-work$|our-services$|vivid-view-studios$|who-are-we$|lets-talk$|digital-marketing-services-in-hyderabad$)[^/.]+)",
  ],
};

const MAX_AGE = 60_000;
let known: Set<string> | null = null;
let at = 0;

const clean = (p: string) => {
  try {
    return decodeURIComponent(p).replace(/\/$/, "");
  } catch {
    return p;
  }
};

async function load(origin: string) {
  const res = await fetch(`${origin}/sitemap.xml`, { cache: "no-store" });
  if (!res.ok) throw new Error(`sitemap answered ${res.status}`);
  const paths = [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => clean(new URL(m[1].replace(/&amp;/g, "&")).pathname));
  if (!paths.length) throw new Error("empty sitemap");
  known = new Set(paths);
  at = Date.now();
}

export async function proxy(req: NextRequest) {
  const path = clean(req.nextUrl.pathname);
  // Previews show drafts that are not in the sitemap yet; the page itself still 404s if there is nothing.
  if (req.cookies.has("__prerender_bypass")) return NextResponse.next();
  try {
    // A miss is checked against a fresh sitemap, so something just published is found at once.
    if (!known || Date.now() - at > MAX_AGE || !known.has(path)) await load(req.nextUrl.origin);
  } catch {
    return NextResponse.next(); // never block a page because this check failed
  }
  return known!.has(path) ? NextResponse.next() : NextResponse.rewrite(new URL("/_missing", req.url), { status: 404 });
}
