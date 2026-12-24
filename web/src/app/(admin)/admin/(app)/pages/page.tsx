"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, forget, useApi } from "@/admin/api";
import { Header } from "@/admin/Shell";
import { Button, Empty, Loading, StatusBadge, useToast, when } from "@/admin/ui";
import { PAGE_LABELS, PAGE_PATHS, type PageId } from "@/server/schema";

type P = { key: PageId; status: "published" | "changed" | "draft"; updatedAt: string | null; updatedBy: string | null };
type Custom = { id: number; title: string; path: string; status: "published" | "changed" | "draft"; updatedAt: string; updatedBy: string | null };

const Row = ({ href, title, sub, status }: { href: string; title: string; sub: string; status: P["status"] }) => (
  <li className="border-b border-neutral-100 last:border-0">
    <Link href={href} className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-50">
      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{title}</span><span className="text-xs text-neutral-500">{sub}</span></span>
      <StatusBadge status={status} short />
    </Link>
  </li>
);

export default function Pages() {
  const toast = useToast();
  const router = useRouter();
  const fixed = useApi<{ pages: P[] }>("pages");
  const custom = useApi<{ items: Custom[] }>("items/custom");
  const [creating, setCreating] = useState(false);
  const create = async () => {
    setCreating(true);
    try {
      const { id } = await api<{ id: number }>("items/custom", "POST");
      forget("items/custom");
      router.push(`/admin/pages/custom/${id}`);
    } catch (e) { toast((e as Error).message, true); setCreating(false); }
  };
  return (
    <>
      <Header title="Pages"><Button kind="primary" onClick={create} busy={creating}>+ New page</Button></Header>
      <div className="flex flex-col gap-8 px-6 py-6">
        <section>
          <h2 className="font-semibold">Your pages</h2>
          <p className="mb-3 text-sm text-neutral-500">Pages you build from sections: hero, text, pictures, cards, questions and more.</p>
          {!custom.data ? <Loading error={custom.error} retry={custom.reload} /> : custom.data.items.length === 0 ? <Empty>No pages yet. Press “+ New page”.</Empty> : (
            <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {custom.data.items.map((c) => <Row key={c.id} href={`/admin/pages/custom/${c.id}`} title={c.title || "Untitled"} sub={`${c.path} · edited ${when(c.updatedAt)}${c.updatedBy ? ` by ${c.updatedBy}` : ""}`} status={c.status} />)}
            </ul>
          )}
        </section>
        <section>
          <h2 className="font-semibold">Site pages</h2>
          <p className="mb-3 text-sm text-neutral-500">The pages of the original design. Edit their text and pictures, or add extra sections at the bottom.</p>
          {!fixed.data ? <Loading error={fixed.error} retry={fixed.reload} /> : (
            <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {fixed.data.pages.map((p) => <Row key={p.key} href={`/admin/pages/${p.key}`} title={PAGE_LABELS[p.key]} sub={`${PAGE_PATHS[p.key]}${p.updatedAt ? ` · edited ${when(p.updatedAt)}${p.updatedBy ? ` by ${p.updatedBy}` : ""}` : ""}`} status={p.status} />)}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
