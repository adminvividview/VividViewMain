"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/admin/api";
import { DropZone, Thumb, useUploader } from "@/admin/MediaPicker";
import { Header } from "@/admin/Shell";
import { Button, Empty, Loading, Modal, cx, useToast, when } from "@/admin/ui";
import { fileUrl, type MediaRow } from "@/admin/upload";

const LINKS: Record<string, string> = { project: "projects", post: "blog", culture: "culture", custom: "pages/custom", page: "pages" };
type Row = MediaRow & { created_at: string };
const size = (n: number | null) => (!n ? "" : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);

export default function Media() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [show, setShow] = useState("");
  const [panel, setPanel] = useState(false);
  const [usage, setUsage] = useState<{ url: string; used: { type: string; id: string; title: string }[] } | null>(null);
  const [open, setOpen] = useState<Row | null>(null);
  const [alt, setAlt] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(() => { api<{ media: Row[] }>(`media?q=${encodeURIComponent(q)}&type=${type}&show=${show}`).then((r) => { setRows(r.media); setErr(null); }, (e: Error) => setErr(e.message)); }, [q, type, show]);
  const openFile = (m: Row) => { setOpen(m); setAlt(m.alt); setUsage(null); api<NonNullable<typeof usage>>(`media/${m.id}/usage`).then(setUsage, () => {}); };
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);
  const { upload, uploading } = useUploader(useCallback((done: MediaRow[]) => { setRows((r) => [...(done as Row[]), ...(r ?? [])]); toast(`${done.length} uploaded.`); }, [toast]));

  const saveAlt = async () => {
    if (!open) return;
    try { await api(`media/${open.id}`, "PATCH", { alt }); setRows((r) => r?.map((x) => (x.id === open.id ? { ...x, alt } : x)) ?? null); toast("Saved."); setOpen(null); }
    catch (e) { toast((e as Error).message, true); }
  };
  const remove = async () => {
    if (!open || !confirm("Delete this file for good?")) return;
    try { await api(`media/${open.id}`, "DELETE"); setRows((r) => r?.filter((x) => x.id !== open.id) ?? null); toast("Deleted."); setOpen(null); }
    catch (e) { toast((e as Error).message, true); }
  };

  return (
    <>
      <Header title="Media library">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-9 w-48 rounded-lg border border-neutral-300 px-3 text-sm" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-9 rounded-lg border border-neutral-300 px-2 text-sm">
          <option value="">All</option><option value="image">Images</option><option value="video">Videos</option>
        </select>
        <select value={show} onChange={(e) => setShow(e.target.value)} className="h-9 rounded-lg border border-neutral-300 px-2 text-sm" aria-label="Which files">
          <option value="">Every file</option><option value="unused">Not used anywhere</option><option value="missing">Missing from storage</option>
        </select>
        <Button onClick={() => setPanel(true)}>Storage</Button>
        <input ref={file} type="file" multiple hidden accept="image/*,video/mp4,video/webm" onChange={(e) => { upload([...(e.target.files ?? [])]); e.target.value = ""; }} />
        <Button kind="primary" onClick={() => file.current?.click()} busy={uploading > 0}>{uploading ? `Uploading ${uploading}…` : "Upload"}</Button>
      </Header>
      <DropZone onFiles={upload} accept="any" className="min-h-[70vh] px-6 py-6">
        <p className="mb-4 text-sm text-neutral-500">Drag files from your computer anywhere here to upload. Files from the old site stay where they are and are not listed.</p>
        {!rows ? <Loading error={err} retry={load} /> : rows.length === 0 ? <Empty>No files yet.</Empty> : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {rows.map((m) => (
              <button key={m.id} type="button" onClick={() => openFile(m)} className="cursor-pointer overflow-hidden rounded-lg border border-neutral-200 bg-white text-left hover:ring-2 hover:ring-forest/40">
                <Thumb m={m} className="aspect-square w-full" />
                <span className={cx("block truncate px-2 py-1.5 text-xs", m.alt ? "text-neutral-700" : "text-amber-700")}>{m.alt || "No description"}</span>
              </button>
            ))}
          </div>
        )}
      </DropZone>
      {open && (
        <Modal title="File details" onClose={() => setOpen(null)} wide>
          <div className="grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex items-center justify-center rounded-lg bg-neutral-100">
              {open.mime.startsWith("video/") ? <video src={fileUrl(open.key)} controls className="max-h-[60vh] w-full" /> :
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fileUrl(open.key)} alt={open.alt} className="max-h-[60vh] w-auto object-contain" />}
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <label className="font-medium">Description <span className="font-normal text-neutral-500">(for Google and screen readers)</span>
                <textarea value={alt} onChange={(e) => setAlt(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 font-normal" />
              </label>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs text-neutral-600">
                <dt>Type</dt><dd>{open.mime}</dd>
                {open.width ? <><dt>Size</dt><dd>{open.width} × {open.height} px, {size(open.size)}</dd></> : null}
                <dt>Added</dt><dd>{when(open.created_at)}</dd>
                <dt>Address</dt><dd className="break-all">{usage?.url ?? fileUrl(open.key)}</dd>
                <dt>Used on</dt><dd>{!usage ? "Checking…" : usage.used.length === 0 ? <span className="text-amber-700">Nowhere. Safe to delete.</span> :
                  <ul className="space-y-0.5">{usage.used.map((u) => <li key={u.type + u.id}><Link className="text-forest underline" href={`/admin/${LINKS[u.type] ?? "pages"}/${u.id}`}>{u.title || u.id}</Link> <span className="text-neutral-400">({u.type})</span></li>)}</ul>}</dd>
              </dl>
              <Button onClick={() => navigator.clipboard.writeText(usage?.url ?? fileUrl(open.key)).then(() => toast("Link copied."))}>Copy link</Button>
              <div className="mt-auto flex gap-2">
                <Button kind="primary" onClick={saveAlt}>Save</Button>
                <Button kind="danger" onClick={remove}>Delete</Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
      {panel && <StoragePanel onClose={() => setPanel(false)} onShow={(v) => { setShow(v); setPanel(false); }} />}
    </>
  );
}

type Info = {
  backend: "r2" | "local"; bucket: string | null; publicUrl: string; mediaBase: string; free: number;
  site: { count: number; bytes: number }; uploads: { count: number; bytes: number }; total: number;
  library: number; missing: number; unused: number; untracked: number;
};
const gb = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)} GB` : `${(n / 1e6).toFixed(0)} MB`);

/** Where files are kept, how full it is, and a live check that uploads and the public address work. */
function StoragePanel({ onClose, onShow }: { onClose: () => void; onShow: (v: string) => void }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [steps, setSteps] = useState<{ step: string; ok: boolean; note?: string }[] | null>(null);
  const [checking, setChecking] = useState(false);
  const load = useCallback((fresh = false) => { api<Info>(`storage${fresh ? "?fresh" : ""}`).then((i) => { setInfo(i); setErr(null); }, (e: Error) => setErr(e.message)); }, []);
  useEffect(() => { load(); }, [load]);
  const check = async () => {
    setChecking(true); setSteps(null);
    try { setSteps((await api<{ steps: NonNullable<typeof steps> }>("storage/check", "POST")).steps); load(true); }
    catch (e) { setSteps([{ step: "Check", ok: false, note: (e as Error).message }]); }
    finally { setChecking(false); }
  };
  const pct = info ? Math.min(100, (info.total / info.free) * 100) : 0;
  return (
    <Modal title="Storage" onClose={onClose} wide>
      {!info ? <Loading error={err} retry={() => { setErr(null); load(); }} /> : (
        <div className="space-y-5 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">Files are kept in</div>
              <div className="font-medium">{info.backend === "r2" ? `Cloudflare R2, bucket "${info.bucket}"` : "This computer (R2 not set up)"}</div>
              <div className="mt-1 break-all text-xs text-neutral-500">Public address: {info.publicUrl}</div>
              {info.publicUrl.includes(".r2.dev") && <div className="mt-1 text-xs text-amber-700">This is Cloudflare&apos;s test address. Before launch, connect a domain (e.g. files.thevividview.in) to the bucket and update NEXT_PUBLIC_FILES_BASE and NEXT_PUBLIC_MEDIA_BASE.</div>}
            </div>
            <div className="rounded-lg border border-neutral-200 p-3">
              <div className="text-xs text-neutral-500">Space used{info.backend === "r2" ? " (free up to 10 GB)" : ""}</div>
              <div className="font-medium">{gb(info.total)}{info.backend === "r2" ? ` of ${gb(info.free)}` : ""}</div>
              {info.backend === "r2" && <div className="mt-2 h-2 overflow-hidden rounded bg-neutral-100"><div className={cx("h-full", pct > 85 ? "bg-red-500" : "bg-forest")} style={{ width: `${pct}%` }} /></div>}
              <div className="mt-2 text-xs text-neutral-500">Uploads: {info.uploads.count} files, {gb(info.uploads.bytes)} · Original site media: {info.site.count} files, {gb(info.site.bytes)}</div>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={() => onShow("")} className="cursor-pointer rounded-lg border border-neutral-200 p-3 text-left hover:bg-neutral-50"><div className="text-2xl font-semibold">{info.library}</div><div className="text-xs text-neutral-500">files in the library</div></button>
            <button type="button" onClick={() => onShow("unused")} className="cursor-pointer rounded-lg border border-neutral-200 p-3 text-left hover:bg-neutral-50"><div className="text-2xl font-semibold">{info.unused}</div><div className="text-xs text-neutral-500">not used on any page or draft. Show them</div></button>
            <button type="button" onClick={() => onShow("missing")} className={cx("cursor-pointer rounded-lg border p-3 text-left hover:bg-neutral-50", info.missing ? "border-red-300 text-red-700" : "border-neutral-200")}><div className="text-2xl font-semibold">{info.missing}</div><div className="text-xs">missing from storage{info.missing ? ". Show them" : ""}</div></button>
          </div>
          <div className="rounded-lg border border-neutral-200 p-3">
            <div className="flex items-center justify-between gap-3">
              <div><div className="font-medium">Check storage</div><div className="text-xs text-neutral-500">Saves a small test file, opens it from the public address and deletes it.</div></div>
              <Button kind="primary" onClick={check} busy={checking}>Run check</Button>
            </div>
            {steps && <ul className="mt-3 space-y-1">{steps.map((s) => <li key={s.step} className={s.ok ? "text-forest" : "text-red-700"}>{s.ok ? "✓" : "✗"} {s.step}{s.note ? `: ${s.note}` : ""}</li>)}</ul>}
          </div>
          <p className="text-xs text-neutral-500">Uploads: images up to 25 MB (JPG, PNG, WebP, AVIF, GIF, SVG), videos up to 300 MB (MP4, WebM). Files go straight from your browser to {info.backend === "r2" ? "R2" : "this computer"}.</p>
        </div>
      )}
    </Modal>
  );
}
