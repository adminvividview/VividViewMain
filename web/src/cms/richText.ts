import type { RichText } from "@/content/projects";

/**
 * Converts between Framer's compact rich text (what components/RichText.tsx renders) and
 * Payload's Lexical JSON (what editors edit). Import uses toLexical, the site reads with fromLexical.
 */
type Attrs = Record<string, string> | null;
type Compact = [4, string, Attrs, ...unknown[]] | [5, string];
type Lex = { type: string; version?: number; children?: Lex[]; [k: string]: unknown };

const BOLD = 1, ITALIC = 2, UNDERLINE = 8;
const block = { direction: "ltr", format: "", indent: 0, version: 1 };
// Lexical list items cannot hold headings, so a heading inside one becomes bold text.
const FORMAT: Record<string, number> = { strong: BOLD, b: BOLD, h5: BOLD, em: ITALIC, i: ITALIC, u: UNDERLINE };

function inline(nodes: unknown[], format = 0): Lex[] {
  return (nodes as Compact[]).flatMap((n): Lex[] => {
    if (n[0] === 5) return [{ type: "text", text: n[1], format, detail: 0, mode: "normal", style: "", version: 1 }];
    if (n[1] === "br") return [{ type: "linebreak", version: 1 }];
    return inline(n.slice(3), format | (FORMAT[n[1]] ?? 0));
  });
}

function list(n: Compact, indent: number): Lex {
  const children = (n.slice(3) as Compact[]).flatMap((li, i): Lex[] => {
    const kids = li.slice(3) as Compact[];
    const nested = kids.filter((k) => k[1] === "ul" || k[1] === "ol");
    const own = kids.filter((k) => !nested.includes(k));
    const item = (c: Lex[]): Lex => ({ type: "listitem", ...block, indent, value: i + 1, children: c });
    return [...(own.length ? [item(inline(own))] : []), ...nested.map((l) => item([list(l, indent + 1)]))];
  });
  return { type: "list", ...block, tag: n[1], listType: n[1] === "ol" ? "number" : "bullet", start: Number((n[2] as Attrs)?.start ?? 1), children };
}

export function toLexical(value: RichText, mediaId: (src: string) => number): { root: Lex } | null {
  if (!value) return null;
  const children = (value.slice(1) as Compact[]).map((n): Lex => {
    const tag = n[1];
    if (tag === "img") {
      const src = (n[2] as Attrs)!.src;
      return { type: "upload", version: 3, format: "", id: crypto.randomUUID().replace(/-/g, "").slice(0, 24), relationTo: "media", value: mediaId(src), fields: {} };
    }
    if (tag === "ul" || tag === "ol") return list(n, 0);
    const kids = inline(n.slice(3));
    if (/^h[1-6]$/.test(tag)) return { type: "heading", tag, ...block, children: kids };
    return { type: "paragraph", ...block, textFormat: 0, textStyle: "", children: kids };
  });
  return { root: { type: "root", ...block, children } };
}

type MediaDoc = { url?: string | null; alt?: string | null; width?: number | null; height?: number | null };

const el = (tag: string, kids: unknown[], attrs: Attrs = null) => [4, tag, attrs, ...kids];

function walk(n: Lex): unknown[] {
  const kids = () => (n.children ?? []).flatMap(walk);
  switch (n.type) {
    case "text": {
      const f = Number(n.format ?? 0);
      let t: unknown = [5, n.text];
      if (f & UNDERLINE) t = el("u", [t]);
      if (f & ITALIC) t = el("em", [t]);
      if (f & BOLD) t = el("strong", [t]);
      return [t];
    }
    case "linebreak":
      return [el("br", [])];
    case "tab":
      return [[5, "\t"]];
    case "paragraph":
      return [el("p", n.children?.length ? kids() : [el("br", [])])];
    case "heading":
      return [el(String(n.tag), kids())];
    case "list": {
      const items: unknown[][] = [];
      for (const li of n.children ?? []) {
        const c = li.children ?? [];
        const isNested = c[0]?.type === "list";
        // Lexical keeps a nested list in its own item; HTML wants it inside the previous one.
        if (isNested && items.length) items[items.length - 1].push(...c.flatMap(walk));
        else items.push(el("li", isNested ? c.flatMap(walk) : [el("p", c.flatMap(walk))]));
      }
      return [el(String(n.tag), items)];
    }
    case "link":
    case "autolink": {
      const href = String((n.fields as { url?: string } | undefined)?.url ?? "");
      return /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? [el("a", kids(), { href })] : kids();
    }
    case "upload": {
      const m = n.value as MediaDoc | null;
      if (!m || typeof m !== "object" || !m.url) return [];
      return [el("img", [], { src: m.url, alt: m.alt ?? "", width: String(m.width ?? ""), height: String(m.height ?? "") })];
    }
    default:
      return kids();
  }
}

export function fromLexical(state: unknown): RichText {
  const root = (state as { root?: Lex } | null)?.root;
  return root?.children?.length ? [1, ...root.children.flatMap(walk)] : null;
}
