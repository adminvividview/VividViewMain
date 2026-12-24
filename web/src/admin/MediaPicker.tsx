"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { Button, Empty, Modal, cx, useToast, Loading } from "./ui";
import { fileUrl, uploadFile, type MediaRow } from "./upload";

export type Accept = "image" | "video" | "any";
const matches = (m: MediaRow, a: Accept) => a === "any" || m.mime.startsWith(a);

export function Thumb({ m, className }: { m: Pick<MediaRow, "key" | "thumb" | "mime" | "alt">; className?: string }) {
  if (m.mime.startsWith("video/") && !m.thumb) return <video src={fileUrl(m.key)} muted preload="metadata" className={cx("object-cover", className)} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={fileUrl(m.thumb ?? m.key)} alt={m.alt} loading="lazy" className={cx("object-cover", className)} />;
}

/** Uploads files dropped on (or chosen in) an area, one after another. */
export function useUploader(onDone: (rows: MediaRow[]) => void) {
  const toast = useToast();
  const [count, setCount] = useState(0);
  const upload = useCallback(async (files: File[]) => {
    const done: MediaRow[] = [];
    setCount(files.length);
    for (const f of files) {
      try { done.push(await uploadFile(f)); } catch (e) { toast(`${f.name}: ${(e as Error).message}`, true); }
      setCount((c) => c - 1);
    }
    if (done.length) { onDone(done); toast(`${done.length} file${done.length > 1 ? "s" : ""} uploaded`); }
  }, [onDone, toast]);
  return { upload, uploading: count };
}

export function DropZone({ onFiles, children, className, accept }: { onFiles: (f: File[]) => void; children: React.ReactNode; className?: string; accept?: Accept }) {
  const [over, setOver] = useState(false);
  return (
    <div
      className={cx(className, over && "ring-2 ring-forest ring-offset-2")}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setOver(false);
        onFiles([...e.dataTransfer.files].filter((f) => !accept || accept === "any" || f.type.startsWith(accept)));
      }}
    >
      {children}
    </div>
  );
}

/** The media library in a window: pick one or several files, or upload new ones. */
export function MediaPicker({ accept, many, onPick, onClose }: { accept: Accept; many?: boolean; onPick: (m: MediaRow[]) => void; onClose: () => void }) {
  const [rows, setRows] = useState<MediaRow[] | null>(null);
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<MediaRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api<{ media: MediaRow[] }>(`media?q=${encodeURIComponent(q)}&type=${accept === "any" ? "" : accept}`).then((r) => { setRows(r.media); setErr(null); }, (e: Error) => setErr(e.message));
  }, [q, accept]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const { upload, uploading } = useUploader(useCallback((done: MediaRow[]) => {
    const ok = done.filter((m) => matches(m, accept));
    setRows((r) => [...ok, ...(r ?? [])]);
    setChosen((c) => (many ? [...c, ...ok] : ok.slice(0, 1)));
  }, [accept, many]));

  const toggle = (m: MediaRow) => setChosen((c) => (c.some((x) => x.id === m.id) ? c.filter((x) => x.id !== m.id) : many ? [...c, m] : [m]));

  return (
    <Modal title={accept === "video" ? "Choose a video" : accept === "image" ? `Choose ${many ? "images" : "an image"}` : "Choose a file"} onClose={onClose} wide>
      <DropZone onFiles={upload} accept={accept} className="flex flex-col gap-4 rounded-lg">
        <div className="flex flex-wrap items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or description" className="h-9 min-w-60 flex-1 rounded-lg border border-neutral-300 px-3 text-sm" />
          <input ref={file} type="file" multiple={many} hidden accept={accept === "any" ? "image/*,video/mp4,video/webm" : accept === "video" ? "video/mp4,video/webm" : "image/*"} onChange={(e) => { upload([...(e.target.files ?? [])]); e.target.value = ""; }} />
          <Button onClick={() => file.current?.click()} busy={uploading > 0}>{uploading ? `Uploading ${uploading}…` : "Upload new"}</Button>
        </div>
        <p className="text-xs text-neutral-500">Tip: drag files from your computer into this window to upload them.</p>
        {rows === null ? <Loading error={err} retry={load} /> : rows.length === 0 ? <Empty>Nothing found.</Empty> : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
            {rows.map((m) => {
              const n = chosen.findIndex((x) => x.id === m.id);
              return (
                <button key={m.id} type="button" onClick={() => toggle(m)} onDoubleClick={() => !many && onPick([m])}
                  className={cx("group relative cursor-pointer overflow-hidden rounded-lg border-2 bg-neutral-100 text-left", n >= 0 ? "border-forest" : "border-transparent hover:border-neutral-300")}>
                  <Thumb m={m} className="aspect-square w-full" />
                  <span className="block truncate px-1.5 py-1 text-[11px] text-neutral-600">{m.alt || m.key}</span>
                  {m.mime.startsWith("video/") && <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 text-[10px] text-white">VIDEO</span>}
                  {n >= 0 && <span className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white">{many ? n + 1 : "✓"}</span>}
                </button>
              );
            })}
          </div>
        )}
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-2 border-t border-neutral-200 bg-white px-5 py-3">
          <Button onClick={onClose}>Cancel</Button>
          <Button kind="primary" disabled={!chosen.length} onClick={() => onPick(chosen)}>{many ? `Add ${chosen.length || ""}` : "Use this"}</Button>
        </div>
      </DropZone>
    </Modal>
  );
}
