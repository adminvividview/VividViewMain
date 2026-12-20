import { createElement, type ReactNode } from "react";
import type { RichText as RichTextData } from "@/content/projects";
import { media } from "@/lib/media";

/**
 * Renders Framer's compact rich text: [1, ...nodes], node = [4, tag, attrs, ...children] | [5, text].
 * TODO(CMS): the new CMS will likely store HTML/Portable Text; swap the renderer, keep the call sites.
 */
const ALLOWED = new Set(["p", "ol", "ul", "li", "strong", "em", "b", "i", "u", "br", "a", "h1", "h2", "h3", "h4", "h5", "h6", "span"]);

type Node = unknown;

function render(node: Node, key: number, cls: Classes): ReactNode {
  if (!Array.isArray(node)) return null;
  if (node[0] === 5) return String(node[1] ?? "");
  if (node[0] !== 4) return null;
  const [, tag, attrs, ...kids] = node as [number, string, Record<string, string> | null, ...Node[]];
  if (tag === "img") {
    if (!attrs?.src) return null;
    // eslint-disable-next-line @next/next/no-img-element
    return <img key={key} src={media(attrs.src)} alt={attrs.alt ?? ""} width={Number(attrs.width) || undefined} height={Number(attrs.height) || undefined} className={cls.img} />;
  }
  const children = kids.map((k, i) => render(k, i, cls));
  const t = ALLOWED.has(tag) ? tag : "span";
  const props: Record<string, unknown> = { key, className: cls[t as keyof Classes] };
  if (t === "a" && attrs?.href) Object.assign(props, { href: attrs.href, target: "_blank", rel: "noopener" });
  return createElement(t, props, ...children);
}

type Classes = Partial<Record<"p" | "ol" | "ul" | "li" | "strong" | "em" | "a" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "img", string>>;

export function RichText({ value, classes = {} }: { value: RichTextData; classes?: Classes }) {
  if (!Array.isArray(value)) return null;
  const [, ...nodes] = value;
  return <>{nodes.map((n, i) => render(n, i, classes))}</>;
}

/** Plain text of a rich text value (for text-reveal effects and meta descriptions). */
export function richTextPlain(value: RichTextData): string {
  const out: string[] = [];
  const walk = (n: Node) => {
    if (!Array.isArray(n)) return;
    if (n[0] === 5) out.push(String(n[1] ?? ""));
    else if (n[0] === 4) (n.slice(3) as Node[]).forEach(walk);
    else (n.slice(1) as Node[]).forEach(walk);
  };
  walk(value);
  return out.join(" ").replace(/\s+/g, " ").trim();
}
