"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Fields } from "@/server/schema";
import { api, ApiError, forget, useApi } from "./api";
import { Form } from "./Fields";
import { Header } from "./Shell";
import { Button, StatusBadge, cx, useToast, when } from "./ui";

type Status = "published" | "changed" | "draft";
export type Row = { draft: Record<string, unknown>; published: Record<string, unknown> | null; status: Status; updated_at: string | null; updated_by: string | null; path?: string };

/**
 * One editor for projects, posts, culture events and fixed pages.
 * Save keeps a draft; Publish puts the draft on the site; Preview shows the draft in a side panel.
 */
export function Editor({ endpoint, fields, title, back, path, canDelete, canUnpublish, afterDelete }: {
  endpoint: string; fields: Fields; title: (d: Record<string, unknown>) => string; back: [string, string];
  path: (d: Record<string, unknown>) => string | null; canDelete?: boolean; canUnpublish?: boolean; afterDelete?: string;
}) {
  const toast = useToast();
  const router = useRouter();
  const [row, setRow] = useState<Row | null>(null);
  const [value, setValue] = useState<Record<string, unknown>>({});
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback((r: Row) => { setRow(r); setValue(structuredClone(r.draft)); setProblems({}); }, []);
  /** After a change: the editor shows the server's answer, and the lists reload on the next visit. */
  const changed = (r: Row) => { load(r); setSeen(r); fetched.set(r); setTouched(false); forget("items/"); forget("pages"); forget("dashboard"); };
  // Shows the remembered copy at once; a fresher copy from the server replaces it only while nothing is edited.
  const fetched = useApi<Row>(endpoint);
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState<Row | undefined>(undefined);
  if (fetched.data && fetched.data !== seen && !touched) {
    // Adjusting state while rendering (React's recommended way to follow a changing input).
    setSeen(fetched.data);
    setRow(fetched.data);
    setValue(structuredClone(fetched.data.draft));
    setProblems({});
  }

  const dirty = useMemo(() => row !== null && JSON.stringify(value) !== JSON.stringify(row.draft), [row, value]);
  const dirtyRef = useRef(dirty);
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirtyRef.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const fail = (e: unknown) => {
    if (e instanceof ApiError && e.problems.length) {
      setProblems(Object.fromEntries(e.problems.map((p) => [p.path, p.message])));
      setTimeout(() => document.querySelector(`[data-path="${e.problems[0].path}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    }
    toast(e instanceof Error ? e.message : "Something went wrong.", true);
  };

  const save = async (quiet = false) => {
    setBusy("save");
    try {
      const r = await api<Row>(endpoint, "PUT", { data: value });
      changed(r);
      setFrameKey((k) => k + 1);
      if (!quiet) toast("Draft saved. Not on the site yet: press Publish when ready.");
      return true;
    } catch (e) { fail(e); return false; } finally { setBusy(null); }
  };
  const action = async (name: "publish" | "unpublish" | "discard") => {
    if (name === "publish" && dirty && !(await save(true))) return;
    if (name === "discard" && !confirm("Throw away all changes since the last publish?")) return;
    if (name === "unpublish" && !confirm("Take this off the website? It stays here as a draft.")) return;
    setBusy(name);
    try {
      const r = await api<Row>(`${endpoint}/${name}`, "POST");
      changed(r);
      setFrameKey((k) => k + 1);
      toast({ publish: "Published. It is on the website now.", unpublish: "Taken off the website.", discard: "Changes thrown away." }[name]);
    } catch (e) { fail(e); } finally { setBusy(null); }
  };
  const remove = async () => {
    if (!confirm(`Delete "${title(value)}" for good? This cannot be undone.`)) return;
    setBusy("delete");
    try { await api(endpoint, "DELETE"); forget("items/"); forget("dashboard"); dirtyRef.current = false; router.push(afterDelete ?? back[0]); } catch (e) { fail(e); setBusy(null); }
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); if (dirtyRef.current) document.getElementById("vv-save")?.click(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const shownError = error ?? (row ? null : fetched.error);
  if (shownError) return <div className="p-8 text-sm text-red-700">{shownError}</div>;
  if (!row) return <div className="p-8 text-sm text-neutral-500">Loading…</div>;
  const href = path(row.draft);

  return (
    <div className="flex min-h-screen flex-col">
      <Header back={back} title={<span className="flex items-center gap-3">{title(value) || "Untitled"} <StatusBadge status={row.status} /></span>}>
        {dirty && <span className="text-xs font-medium text-amber-700">Unsaved changes</span>}
        {href && <Button kind="ghost" onClick={() => setPreview((p) => !p)}>{preview ? "Hide preview" : "Preview"}</Button>}
        <Button id="vv-save" onClick={() => save()} busy={busy === "save"} disabled={!dirty} title="Ctrl+S">Save draft</Button>
        <Button kind="primary" onClick={() => action("publish")} busy={busy === "publish"} disabled={!dirty && row.status === "published"}>Publish</Button>
      </Header>
      <div className={cx("grid flex-1", preview && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
        <div className="mx-auto w-full max-w-3xl px-6 py-6">
          <p className="mb-5 text-xs text-neutral-500">
            {row.updated_at ? `Last saved ${when(row.updated_at)}${row.updated_by ? ` by ${row.updated_by}` : ""}. ` : ""}
            {row.status === "draft" ? "Not on the website yet." : row.status === "changed" ? "The website still shows the last published version." : "The website shows this version."}
            {href && row.status !== "draft" && <> <a className="underline" href={href} target="_blank" rel="noreferrer">Open live page ↗</a></>}
          </p>
          <Form fields={fields} value={value} onChange={(v) => { setTouched(true); setValue(v); }} problems={problems} />
          <div className="mt-10 flex flex-wrap gap-2 border-t border-neutral-200 pt-5">
            {row.status === "changed" && <Button onClick={() => action("discard")} busy={busy === "discard"}>Discard changes</Button>}
            {canUnpublish && row.status !== "draft" && <Button onClick={() => action("unpublish")} busy={busy === "unpublish"}>Take off the website</Button>}
            {canDelete && <Button kind="danger" onClick={remove} busy={busy === "delete"}>Delete</Button>}
          </div>
        </div>
        {preview && href && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] flex-col border-l border-neutral-200 bg-neutral-100 lg:flex">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-2 text-xs text-neutral-500">
              <span>Preview of the saved draft{dirty ? " (save to see your latest changes)" : ""}</span>
              <span className="flex gap-3">
                <button type="button" className="cursor-pointer hover:text-neutral-900" onClick={() => setFrameKey((k) => k + 1)}>Reload</button>
                <a className="hover:text-neutral-900" href={`/api/admin/preview?path=${encodeURIComponent(href)}`} target="_blank" rel="noreferrer">Full screen ↗</a>
              </span>
            </div>
            <iframe key={frameKey} title="Preview" src={`/api/admin/preview?path=${encodeURIComponent(href)}`} className="w-full flex-1 bg-white" />
          </aside>
        )}
      </div>
    </div>
  );
}
