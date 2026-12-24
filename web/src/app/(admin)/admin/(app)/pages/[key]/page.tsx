"use client";
import { useParams } from "next/navigation";
import { Editor } from "@/admin/Editor";
import { PAGE_FIELDS, PAGE_LABELS, PAGE_PATHS, type PageId } from "@/server/schema";

export default function PageEditor() {
  const { key } = useParams<{ key: PageId }>();
  if (!(key in PAGE_FIELDS)) return <p className="p-8 text-sm">Unknown page.</p>;
  return (
    <Editor key={key} endpoint={`page/${key}`} fields={PAGE_FIELDS[key]} back={["/admin/pages", "Pages"]}
      title={() => PAGE_LABELS[key]} path={() => (key === "seo" ? null : PAGE_PATHS[key])} />
  );
}
