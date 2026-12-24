import { filesDir } from "@/server/storage";
import { serveFile } from "@/server/serveFile";

/**
 * CMS uploads stored on this computer (no R2 configured). With R2, NEXT_PUBLIC_FILES_BASE points
 * the site straight at the bucket and this route is not used.
 */
export async function GET(req: Request, ctx: RouteContext<"/files/[...key]">) {
  const { key } = await ctx.params;
  return serveFile(req, filesDir(), key);
}
