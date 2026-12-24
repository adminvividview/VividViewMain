import path from "node:path";
import { serveFile } from "@/server/serveFile";

/** Dev-only server for ../media-archive. In production NEXT_PUBLIC_MEDIA_BASE points at the CDN. */
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.MEDIA_ROOT ?? path.join(process.cwd(), "..", "media-archive"));

export async function GET(req: Request, ctx: RouteContext<"/media/[...path]">) {
  if (process.env.NODE_ENV === "production" && !process.env.MEDIA_ROOT) return new Response("Not found", { status: 404 });
  const { path: parts } = await ctx.params;
  return serveFile(req, ROOT, parts);
}
