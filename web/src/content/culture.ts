import raw from "./cms/culture.json";
import type { RichText } from "./projects";

type Img = { src: string; width: number; height: number };
export type CultureEvent = { id: string; slug: string; name: string; content: RichText | null; images: Img[] };

type Raw = (typeof raw)[number] & Record<string, unknown>;

/** Company-culture events, in live CMS order (event 7 … Diwali). */
export const CULTURE: CultureEvent[] = (raw as Raw[]).map((e) => ({
  id: e.id,
  slug: Object.values((e._other as Record<string, string>) ?? {})[0] ?? e.id,
  name: e.name,
  content: (e.content as unknown as RichText) ?? null,
  images: ["titleImage", "image1", "image2", "image3", "image4", "image5"].map((k) => e[k] as Img | null).filter((x): x is Img => !!x),
}));
