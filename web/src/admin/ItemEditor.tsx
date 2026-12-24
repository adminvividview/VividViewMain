"use client";
import { useParams } from "next/navigation";
import { ITEMS, type ItemKind } from "@/server/schema";
import { Editor } from "./Editor";

export function ItemEditor({ kind, base }: { kind: ItemKind; base: string }) {
  const { id } = useParams<{ id: string }>();
  const meta = ITEMS[kind];
  return (
    <Editor key={id} endpoint={`item/${id}`} fields={meta.fields} back={[base, meta.plural]} canDelete canUnpublish
      title={(d) => String(d[meta.title] ?? "")} path={(d) => (d.slug ? meta.path(d) : null)} />
  );
}
