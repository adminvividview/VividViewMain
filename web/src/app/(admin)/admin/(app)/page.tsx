"use client";
import Link from "next/link";
import { useApi } from "@/admin/api";
import { Header, useMe } from "@/admin/Shell";
import { Empty, Loading, StatusBadge, when } from "@/admin/ui";
import { PAGE_LABELS, type PageId } from "@/server/schema";

type Pending = { type: "project" | "post" | "culture" | "custom" | "page"; id: string; name: string; status: "changed" | "draft" | "published"; by: string | null; at: string };
type Dash = { pending: Pending[]; activity: { at: string; actor: string; action: string; target: string | null }[]; new_enquiries: number; subscribers: number };
const LINK = { project: "projects", post: "blog", culture: "culture", custom: "pages/custom", page: "pages" } as const;
const KIND = { project: "Project", post: "Blog post", culture: "Culture event", custom: "New page", page: "Page" } as const;

export default function Dashboard() {
  const me = useMe();
  const { data: d, error, reload } = useApi<Dash>("dashboard");
  return (
    <>
      <Header title={`Hello${me?.name ? `, ${me.name.split(" ")[0]}` : ""}`} />
      <div className="grid gap-6 px-6 py-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <h2 className="mb-1 font-semibold">Waiting to be published</h2>
          <p className="mb-3 text-sm text-neutral-500">Drafts saved here or by Claude. Open one, check the preview, then press Publish.</p>
          {!d ? <Loading error={error} retry={reload} /> : d.pending.length === 0 ? <Empty>Everything is published.</Empty> : (
            <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {d.pending.map((p) => (
                <li key={`${p.type}-${p.id}`} className="border-b border-neutral-100 last:border-0">
                  <Link href={`/admin/${LINK[p.type]}/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-50">
                    <span className="w-24 shrink-0 text-xs text-neutral-500">{KIND[p.type]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{p.type === "page" ? PAGE_LABELS[p.id as PageId] ?? p.id : p.name || "Untitled"}</span>
                      <span className="text-xs text-neutral-500">{when(p.at)}{p.by ? ` by ${p.by}` : ""}</span>
                    </span>
                    <StatusBadge status={p.status} short />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="flex flex-col gap-6">
          {d && (
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/inbox" className="rounded-xl border border-neutral-200 bg-white p-4 hover:bg-neutral-50"><p className="text-2xl font-semibold">{d.new_enquiries}</p><p className="text-sm text-neutral-500">new enquiries</p></Link>
              <Link href="/admin/inbox" className="rounded-xl border border-neutral-200 bg-white p-4 hover:bg-neutral-50"><p className="text-2xl font-semibold">{d.subscribers}</p><p className="text-sm text-neutral-500">newsletter subscribers</p></Link>
            </div>
          )}
          <div>
            <h2 className="mb-3 font-semibold">Recent activity</h2>
            {d && (d.activity.length === 0 ? <Empty>Nothing yet.</Empty> : (
              <ul className="flex flex-col gap-2 text-sm">
                {d.activity.map((a, i) => (
                  <li key={i} className="flex gap-3"><span className="w-28 shrink-0 text-xs text-neutral-400">{when(a.at)}</span><span><b className="font-medium">{a.actor}</b> {a.action} {a.target}</span></li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
