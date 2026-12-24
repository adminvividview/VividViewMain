"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ITEMS, SECTIONS, type ItemKind } from "@/server/schema";
import { api, useApi } from "./api";
import { srcUrl } from "./Fields";
import { Header } from "./Shell";
import { Button, Empty, Loading, StatusBadge, cx, useToast, when } from "./ui";

type Item = { id: number; title: string; slug: string; section: string | null; image: string | null; status: "published" | "changed" | "draft"; updatedAt: string; updatedBy: string | null; path: string };

/** Projects, blog posts or culture events. Drag rows to change the order on the site. */
export function ItemList({ kind, base }: { kind: ItemKind; base: string }) {
  const meta = ITEMS[kind];
  const toast = useToast();
  const router = useRouter();
  const { data, set, error, reload } = useApi<{ items: Item[] }>(`items/${kind}`);
  const items = data?.items ?? null;
  const setItems = (v: Item[]) => set({ items: v });
  const [section, setSection] = useState<string>(kind === "project" ? Object.keys(SECTIONS)[0] : "");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const from = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);


  const shown = (items ?? []).filter((i) => (!section || i.section === section) && (!q || i.title.toLowerCase().includes(q.toLowerCase())));
  const canDrag = !q;

  const drop = async (to: number) => {
    const f = from.current;
    from.current = null;
    setOver(null);
    if (f === null || f === to || !items) return;
    const list = [...shown];
    const [x] = list.splice(f, 1);
    list.splice(to, 0, x);
    // Keep other sections in place; only this tab's rows change order.
    const ids = new Set(list.map((i) => i.id));
    let k = 0;
    const next = items.map((i) => (ids.has(i.id) ? list[k++] : i));
    setItems(next);
    try { await api(`items/${kind}/order`, "POST", { ids: next.map((i) => i.id) }); toast("Order saved. The site shows the new order."); }
    catch (e) { toast((e as Error).message, true); if (items) setItems(items); }
  };

  const create = async () => {
    setCreating(true);
    try {
      const { id } = await api<{ id: number }>(`items/${kind}`, "POST");
      router.push(`${base}/${id}`);
    } catch (e) { toast((e as Error).message, true); setCreating(false); }
  };

  return (
    <>
      <Header title={meta.plural}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-9 w-48 rounded-lg border border-neutral-300 px-3 text-sm" />
        <Button kind="primary" onClick={create} busy={creating}>+ New {meta.label.toLowerCase()}</Button>
      </Header>
      <div className="px-6 py-5">
        {kind === "project" && (
          <div className="mb-4 flex flex-wrap gap-1">
            {Object.entries(SECTIONS).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setSection(k)} className={cx("cursor-pointer rounded-full px-4 py-1.5 text-sm", section === k ? "bg-forest text-white" : "bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-100")}>
                {l} <span className="opacity-60">{items?.filter((i) => i.section === k).length ?? ""}</span>
              </button>
            ))}
          </div>
        )}
        {items === null ? <Loading error={error} retry={reload} /> : shown.length === 0 ? <Empty>Nothing here yet.</Empty> : (
          <>
            {canDrag && shown.length > 1 && <p className="mb-2 text-xs text-neutral-500">Drag ⠿ to change the order on the website.</p>}
            <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {shown.map((i, n) => (
                <li key={i.id}
                  onDragOver={(e) => { if (from.current !== null) { e.preventDefault(); setOver(n); } }}
                  onDrop={(e) => { e.preventDefault(); drop(n); }}
                  className={cx("flex items-center gap-3 border-b border-neutral-100 px-3 py-2 last:border-0", over === n && "bg-lime/20")}>
                  {canDrag && <span draggable onDragStart={(e) => { from.current = n; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(n)); }} onDragEnd={() => { from.current = null; setOver(null); }}
                    className="cursor-grab select-none px-1 text-lg text-neutral-400 active:cursor-grabbing" title="Drag to reorder">⠿</span>}
                  <div className="size-12 shrink-0 overflow-hidden rounded-md bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {i.image && <img src={srcUrl(i.image)} alt="" loading="lazy" className="size-full object-cover" />}
                  </div>
                  <Link href={`${base}/${i.id}`} className="min-w-0 flex-1">
                    <span className="block truncate font-medium hover:underline">{i.title || "Untitled"}</span>
                    <span className="block truncate text-xs text-neutral-500">{i.path} · edited {when(i.updatedAt)}{i.updatedBy ? ` by ${i.updatedBy}` : ""}</span>
                  </Link>
                  <StatusBadge status={i.status} short />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
