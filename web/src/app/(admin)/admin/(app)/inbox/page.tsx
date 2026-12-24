"use client";
import { Fragment, useState } from "react";
import { api, useApi } from "@/admin/api";
import { Header } from "@/admin/Shell";
import { Button, Empty, Loading, cx, useToast, when } from "@/admin/ui";

type Enquiry = { id: number; data: Record<string, unknown>; status: "new" | "contacted" | "closed"; notes: string | null; created_at: string };
type Sub = { id: number; email: string; created_at: string };
const LABEL = { new: "New", contacted: "Contacted", closed: "Closed" };

export default function Inbox() {
  const toast = useToast();
  const [tab, setTab] = useState<"enquiries" | "subscribers">("enquiries");
  type D = { enquiries: Enquiry[]; subscribers: Sub[] };
  const { data: d, set, error, reload } = useApi<D>("inbox");
  const setD = (f: (x: D | undefined) => D | undefined) => { const v = f(d); if (v) set(v); };
  const [open, setOpen] = useState<number | null>(null);

  const update = async (e: Enquiry, patch: Partial<Enquiry>) => {
    const next = { ...e, ...patch };
    setD((x) => x && { ...x, enquiries: x.enquiries.map((y) => (y.id === e.id ? next : y)) });
    try { await api(`enquiry/${e.id}`, "PATCH", { status: next.status, notes: next.notes ?? "" }); } catch (err) { toast((err as Error).message, true); }
  };
  const csv = () => {
    const text = "email,date\n" + (d?.subscribers ?? []).map((s) => `${s.email},${s.created_at.slice(0, 10)}`).join("\n");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type: "text/csv" })), download: "subscribers.csv" });
    a.click();
  };

  return (
    <>
      <Header title="Inbox">
        {tab === "subscribers" && d?.subscribers.length ? <Button onClick={csv}>Download list</Button> : null}
      </Header>
      <div className="px-6 py-5">
        <div className="mb-4 flex gap-1">
          {(["enquiries", "subscribers"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cx("cursor-pointer rounded-full px-4 py-1.5 text-sm capitalize", tab === t ? "bg-forest text-white" : "bg-white ring-1 ring-neutral-200")}>
              {t} {d && <span className="opacity-60">{d[t].length}</span>}
            </button>
          ))}
        </div>
        {!d ? <Loading error={error} retry={reload} /> : tab === "enquiries" ? (
          d.enquiries.length === 0 ? <Empty>No enquiries yet. They arrive from the Let&apos;s talk form.</Empty> : (
            <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {d.enquiries.map((e) => {
                const name = String(e.data.name ?? e.data.email ?? "Enquiry");
                return (
                  <li key={e.id} className="border-b border-neutral-100 last:border-0">
                    <button type="button" onClick={() => setOpen(open === e.id ? null : e.id)} className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-neutral-50">
                      <span className={cx("size-2 shrink-0 rounded-full", e.status === "new" ? "bg-red-500" : e.status === "contacted" ? "bg-amber-400" : "bg-neutral-300")} />
                      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className="text-xs text-neutral-500">{when(e.created_at)}</span></span>
                      <span className="text-xs text-neutral-500">{LABEL[e.status]}</span>
                    </button>
                    {open === e.id && (
                      <div className="grid gap-4 border-t border-neutral-100 bg-neutral-50 px-4 py-4 md:grid-cols-2">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                          {Object.entries(e.data).filter(([, v]) => v !== "" && v !== null).map(([k, v]) => (
                            <Fragment key={k}><dt className="capitalize text-neutral-500">{k}</dt><dd className="whitespace-pre-wrap break-words">{k === "email" ? <a className="underline" href={`mailto:${v}`}>{String(v)}</a> : Array.isArray(v) ? v.join(", ") : String(v)}</dd></Fragment>
                          ))}
                        </dl>
                        <div className="flex flex-col gap-2">
                          <select value={e.status} onChange={(x) => update(e, { status: x.target.value as Enquiry["status"] })} className="h-9 w-40 rounded-lg border border-neutral-300 px-2 text-sm">
                            {Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                          <textarea defaultValue={e.notes ?? ""} placeholder="Notes for the team" rows={4} onBlur={(x) => x.target.value !== (e.notes ?? "") && update(e, { notes: x.target.value })} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : d.subscribers.length === 0 ? <Empty>No subscribers yet.</Empty> : (
          <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white text-sm">
            {d.subscribers.map((s) => (
              <li key={s.id} className="flex items-center gap-3 border-b border-neutral-100 px-4 py-2 last:border-0">
                <span className="flex-1">{s.email}</span><span className="text-xs text-neutral-500">{when(s.created_at)}</span>
                <button type="button" className="cursor-pointer text-xs text-red-600" onClick={async () => {
                  if (!confirm(`Remove ${s.email}?`)) return;
                  await api(`subscriber/${s.id}`, "DELETE");
                  setD((x) => x && { ...x, subscribers: x.subscribers.filter((y) => y.id !== s.id) });
                }}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
