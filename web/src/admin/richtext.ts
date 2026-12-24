"use client";

/**
 * The site stores rich text in Framer's compact form: [1, ...nodes], node = [4, tag, attrs, ...kids] | [5, text].
 * The editor works on HTML; these convert both ways and drop anything not allowed.
 */
type Node = [4, string, Record<string, string> | null, ...unknown[]] | [5, string];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ATTRS: Record<string, string[]> = { a: ["href"], img: ["src", "alt", "width", "height"], ol: ["start"] };

export function toHtml(value: unknown): string {
  if (!Array.isArray(value) || value[0] !== 1) return "";
  const out = (n: unknown): string => {
    if (!Array.isArray(n)) return "";
    if (n[0] === 5) return esc(String(n[1] ?? ""));
    const [, tag, attrs, ...kids] = n as Node & unknown[];
    const a = Object.entries((attrs as Record<string, string> | null) ?? {}).filter(([k]) => ATTRS[tag as string]?.includes(k)).map(([k, v]) => ` ${k}="${esc(String(v))}"`).join("");
    if (tag === "br" || tag === "img") return `<${tag}${a}>`;
    return `<${tag}${a}>${(kids as unknown[]).map(out).join("")}</${tag}>`;
  };
  return value.slice(1).map(out).join("");
}

const BLOCK = new Set(["p", "h2", "h3", "h4", "h5", "ul", "ol"]);
const INLINE: Record<string, string> = { strong: "strong", b: "strong", em: "em", i: "em", u: "u", a: "a", br: "br" };

export function fromHtml(html: string): unknown[] | null {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const inline = (el: ChildNode): unknown[] => {
    if (el.nodeType === 3) return el.textContent ? [[5, el.textContent]] : [];
    if (el.nodeType !== 1) return [];
    const e = el as HTMLElement;
    const tag = e.tagName.toLowerCase();
    const kids = [...e.childNodes].flatMap(inline);
    if (tag === "img") {
      const src = e.getAttribute("src") ?? "";
      const keep = src.startsWith("/files/") || src.startsWith("http") || src.startsWith("images/") ? src : null;
      return keep ? [[4, "img", { src: keep.replace(/^.*?\/files\//, "/files/"), alt: e.getAttribute("alt") ?? "", width: e.getAttribute("width") ?? "", height: e.getAttribute("height") ?? "" }]] : [];
    }
    const t = INLINE[tag];
    if (!t) return kids;
    if (t === "br") return [[4, "br", null]];
    if (t === "a") {
      const href = e.getAttribute("href") ?? "";
      return /^(https?:|mailto:|tel:|\/)/i.test(href) ? [[4, "a", { href }, ...kids]] : kids;
    }
    return kids.length ? [[4, t, null, ...kids]] : [];
  };
  const blocks: unknown[] = [];
  let loose: unknown[] = [];
  const flush = () => {
    if (loose.some((n) => !(Array.isArray(n) && n[0] === 5 && !String(n[1]).trim()))) blocks.push([4, "p", null, ...loose]);
    loose = [];
  };
  const list = (e: HTMLElement): unknown => {
    const items = [...e.children].filter((c) => c.tagName === "LI").map((li) => {
      const nested = [...li.children].filter((c) => c.tagName === "UL" || c.tagName === "OL").map((c) => list(c as HTMLElement));
      const own = [...li.childNodes].filter((c) => !(c.nodeType === 1 && ["UL", "OL"].includes((c as HTMLElement).tagName))).flatMap(inline);
      return [4, "li", null, ...(own.length ? [[4, "p", null, ...own]] : []), ...nested];
    });
    const tag = e.tagName.toLowerCase();
    return [4, tag, tag === "ol" && e.getAttribute("start") ? { start: e.getAttribute("start")! } : null, ...items];
  };
  for (const n of [...doc.body.childNodes]) {
    const tag = n.nodeType === 1 ? (n as HTMLElement).tagName.toLowerCase() : "";
    if (tag === "ul" || tag === "ol") { flush(); blocks.push(list(n as HTMLElement)); }
    else if (BLOCK.has(tag) || tag === "div" || tag === "h1" || tag === "h6") {
      flush();
      const kids = [...n.childNodes].flatMap(inline);
      const t = tag === "div" ? "p" : tag === "h1" ? "h2" : tag === "h6" ? "h5" : tag;
      if (kids.length) blocks.push([4, t, null, ...kids]);
    } else if (tag === "img") { flush(); blocks.push(...inline(n)); }
    else loose.push(...inline(n));
  }
  flush();
  return blocks.length ? [1, ...blocks] : null;
}
