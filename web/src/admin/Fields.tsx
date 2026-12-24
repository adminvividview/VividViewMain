"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BLOCKS, blank, blankOf, nice, type Field, type Fields } from "@/server/schema";
import { DropZone, MediaPicker, Thumb, useUploader, type Accept } from "./MediaPicker";
import { fromHtml, toHtml } from "./richtext";
import { Button, Modal, cx } from "./ui";
import { media } from "@/lib/media";
import { toImage, type MediaRow } from "./upload";

/**
 * Renders a form from a field list (src/server/schema.ts). Values stay in the shape the site renders,
 * so what is saved is exactly what the page shows. Problems from the server are shown per field.
 */
type Img = { src: string; alt?: string; width?: number; height?: number } | null;
type Problems = Record<string, string>;
type Props = { fields: Fields; value: Record<string, unknown>; onChange: (v: Record<string, unknown>) => void; problems: Problems; base?: string };

const inputCls = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";
/** Preview address of any stored image (CMS uploads and the original archive alike). */
export const srcUrl = (src: string) => media(src);

export function Form({ fields, value, onChange, problems, base = "" }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {Object.entries(fields).map(([k, f]) => (
        <FieldRow key={k} name={k} f={f} path={base ? `${base}.${k}` : k} value={value[k]} problems={problems} onChange={(v) => onChange({ ...value, [k]: v })} />
      ))}
    </div>
  );
}

function Label({ f, path, problems, children, htmlFor }: { f: Field; path: string; problems: Problems; children: ReactNode; htmlFor?: string }) {
  const err = problems[path];
  return (
    <div className="flex flex-col gap-1.5" data-path={path}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-neutral-800">
        {f.label}
        {"optional" in f && f.optional && <span className="ml-1.5 font-normal text-neutral-400">optional</span>}
      </label>
      {f.help && <p className="-mt-1 text-xs text-neutral-500">{f.help}</p>}
      {children}
      {err && <p className="text-xs font-medium text-red-700">{err}</p>}
    </div>
  );
}

function FieldRow({ name, f, path, value, onChange, problems }: { name: string; f: Field; path: string; value: unknown; onChange: (v: unknown) => void; problems: Problems }) {
  const id = `f-${path}`;
  const bad = problems[path] ? "border-red-400" : "";
  switch (f.t) {
    case "text":
      return (
        <Label f={f} path={path} problems={problems} htmlFor={id}>
          {f.options ? (
            <select id={id} className={cx(inputCls, bad)} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
              {Object.entries(f.options).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ) : f.area ? (
            <textarea id={id} className={cx(inputCls, bad, "min-h-24")} rows={Math.min(10, Math.max(3, String(value ?? "").split("\n").length + 1))} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
          ) : (
            <input id={id} className={cx(inputCls, bad)} value={String(value ?? "")} onChange={(e) => onChange(e.target.value === "" && name !== "slug" && f.optional ? null : e.target.value)} />
          )}
        </Label>
      );
    case "number":
      return (
        <Label f={f} path={path} problems={problems} htmlFor={id}>
          <input id={id} type="number" min={f.min} className={cx(inputCls, bad, "max-w-40")} value={value === null || value === undefined ? "" : String(value)}
            onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
        </Label>
      );
    case "bool":
      return (
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="peer sr-only" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span className="relative h-6 w-10 rounded-full bg-neutral-300 transition peer-checked:bg-forest peer-focus-visible:ring-2 peer-focus-visible:ring-forest/40 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
          {f.label}
        </label>
      );
    case "date":
      return (
        <Label f={f} path={path} problems={problems} htmlFor={id}>
          <input id={id} type="date" className={cx(inputCls, bad, "max-w-48")} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
        </Label>
      );
    case "image":
      return <Label f={f} path={path} problems={problems}><ImageField value={value as Img} accept={f.accept} onChange={onChange} /></Label>;
    case "images":
      return <Label f={f} path={path} problems={problems}><Gallery value={((value as Img[]) ?? []).filter((x): x is NonNullable<Img> => Boolean(x))} accept="image" onChange={onChange} /></Label>;
    case "videos":
      return (
        <Label f={f} path={path} problems={problems}>
          <Gallery value={((value as string[]) ?? []).map((src) => ({ src }))} accept="video" onChange={(v) => onChange((v as { src: string }[]).map((x) => x.src))} />
        </Label>
      );
    case "rich":
      return <Label f={f} path={path} problems={problems}><RichEditor value={value} onChange={onChange} /></Label>;
    case "group":
      return (
        <fieldset className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4">
          <legend className="px-1 text-sm font-semibold">{f.label}</legend>
          {f.help && <p className="mb-3 text-xs text-neutral-500">{f.help}</p>}
          <Form fields={f.fields} value={(value as Record<string, unknown>) ?? {}} onChange={onChange} problems={problems} base={path} />
        </fieldset>
      );
    case "blocks":
      return <BlocksField f={f} path={path} value={(value as Record<string, unknown>[]) ?? []} onChange={onChange} problems={problems} />;
    case "list":
      return <ListField f={f} path={path} value={(value as Record<string, unknown>[]) ?? []} onChange={onChange} problems={problems} />;
  }
}

// ---------- Images ----------

function ImageField({ value, accept, onChange }: { value: Img; accept: Accept; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState(false);
  const { upload, uploading } = useUploader((rows) => onChange(toImage(rows[0])));
  const video = value && /\.(mp4|webm)$/i.test(value.src);
  return (
    <DropZone onFiles={(f) => upload(f.slice(0, 1))} accept={accept} className="flex items-start gap-4 rounded-lg">
      <div className="relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        {uploading ? <span className="size-6 animate-spin rounded-full border-2 border-forest border-t-transparent" /> : value ? (
          video ? <video src={srcUrl(value.src)} muted className="size-full object-cover" /> :
          // eslint-disable-next-line @next/next/no-img-element
          <img src={srcUrl(value.src)} alt="" className="size-full object-contain" />
        ) : <span className="text-xs text-neutral-400">Empty</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setOpen(true)}>{value ? "Replace" : "Choose"}</Button>
          {value && <Button kind="ghost" onClick={() => onChange(null)}>Remove</Button>}
        </div>
        {value && !video && (
          <input className={cx(inputCls, "text-xs")} placeholder="Description for Google and screen readers" value={value.alt ?? ""} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
        )}
        <p className="text-xs text-neutral-400">Or drop a file here.</p>
      </div>
      {open && <MediaPicker accept={accept} onClose={() => setOpen(false)} onPick={(m) => { onChange(toImage(m[0])); setOpen(false); }} />}
    </DropZone>
  );
}

/** Drag to reorder. Works for image lists and video lists. */
function useReorder<T>(list: T[], onChange: (l: T[]) => void) {
  const from = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const handle = (i: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => { from.current = i; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); },
    onDragOver: (e: React.DragEvent) => { if (from.current !== null) { e.preventDefault(); setOver(i); } },
    onDragEnd: () => { from.current = null; setOver(null); },
    onDrop: (e: React.DragEvent) => {
      if (from.current === null) return;
      e.preventDefault();
      const l = [...list];
      const [x] = l.splice(from.current, 1);
      l.splice(i, 0, x);
      from.current = null;
      setOver(null);
      onChange(l);
    },
  });
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const l = [...list];
    [l[i], l[j]] = [l[j], l[i]];
    onChange(l);
  };
  return { handle, over, move };
}

function Gallery({ value, accept, onChange }: { value: { src: string; alt?: string }[]; accept: "image" | "video"; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState(false);
  const { handle, over } = useReorder(value, onChange);
  const add = (rows: MediaRow[]) => onChange([...value, ...rows.map(toImage)]);
  const { upload, uploading } = useUploader(add);
  return (
    <DropZone onFiles={upload} accept={accept} className="rounded-lg">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-2">
        {value.map((img, i) => (
          <div key={`${img.src}-${i}`} {...handle(i)} className={cx("group relative aspect-square cursor-grab overflow-hidden rounded-lg border bg-neutral-100 active:cursor-grabbing", over === i ? "border-forest ring-2 ring-forest" : "border-neutral-200")}>
            {accept === "video" ? <video src={srcUrl(img.src)} muted preload="metadata" className="size-full object-cover" /> :
              // eslint-disable-next-line @next/next/no-img-element
              <img src={srcUrl(img.src)} alt={img.alt ?? ""} loading="lazy" className="pointer-events-none size-full object-cover" />}
            <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[11px] text-white">{i + 1}</span>
            <button type="button" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 hidden size-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-sm shadow group-hover:flex">×</button>
          </div>
        ))}
        <button type="button" onClick={() => setOpen(true)} className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-neutral-300 text-sm text-neutral-500 hover:border-forest hover:text-forest">
          {uploading ? <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <span className="text-2xl leading-none">+</span>}
          {uploading ? `Uploading ${uploading}` : "Add"}
        </button>
      </div>
      {value.length > 1 && <p className="mt-2 text-xs text-neutral-400">Drag to change the order. Drop files here to upload.</p>}
      {open && <MediaPicker accept={accept} many onClose={() => setOpen(false)} onPick={(m) => { add(m); setOpen(false); }} />}
    </DropZone>
  );
}

// ---------- Lists ----------

const rowTitle = (fields: Fields, row: Record<string, unknown>, i: number) => {
  const k = Object.keys(fields).find((k) => fields[k].t === "text" && typeof row[k] === "string" && row[k]);
  return k ? String(row[k]).split("\n")[0].slice(0, 80) : `Item ${i + 1}`;
};

function ListField({ f, path, value, onChange, problems }: { f: Extract<Field, { t: "list" }>; path: string; value: Record<string, unknown>[]; onChange: (v: unknown) => void; problems: Problems }) {
  const [openRow, setOpenRow] = useState<number | null>(null);
  const { handle, over, move } = useReorder(value, onChange);
  const hasProblem = (i: number) => Object.keys(problems).some((p) => p.startsWith(`${path}.${i}.`));
  const full = f.max !== undefined && value.length >= f.max;
  return (
    <div className="flex flex-col gap-2" data-path={path}>
      <div>
        <p className="text-sm font-medium">{f.label}</p>
        {f.help && <p className="text-xs text-neutral-500">{f.help}</p>}
        {problems[path] && <p className="text-xs font-medium text-red-700">{problems[path]}</p>}
      </div>
      <ul className="flex flex-col gap-1.5">
        {value.map((row, i) => (
          <li key={i} className={cx("rounded-lg border bg-white", over === i ? "border-forest ring-2 ring-forest/30" : hasProblem(i) ? "border-red-300" : "border-neutral-200")}
            onDragOver={handle(i).onDragOver} onDrop={handle(i).onDrop}>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <span {...handle(i)} title="Drag to reorder" className="cursor-grab select-none px-1 text-neutral-400 active:cursor-grabbing">⠿</span>
              <button type="button" className="min-w-0 flex-1 cursor-pointer truncate py-1 text-left text-sm" onClick={() => setOpenRow(openRow === i ? null : i)}>
                <span className="mr-2 text-neutral-400">{openRow === i ? "▾" : "▸"}</span>{rowTitle(f.fields, row, i)}
              </button>
              <button type="button" aria-label="Move up" className="cursor-pointer px-1 text-neutral-400 hover:text-neutral-800 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button type="button" aria-label="Move down" className="cursor-pointer px-1 text-neutral-400 hover:text-neutral-800 disabled:opacity-30" disabled={i === value.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="cursor-pointer px-1 text-xs text-neutral-500 hover:text-neutral-900 disabled:opacity-30" disabled={full} onClick={() => onChange([...value.slice(0, i + 1), structuredClone(row), ...value.slice(i + 1)])}>Copy</button>
              <button type="button" className="cursor-pointer px-1 text-xs text-red-600 hover:text-red-800" onClick={() => { if (confirm("Remove this item?")) onChange(value.filter((_, j) => j !== i)); }}>Remove</button>
            </div>
            {openRow === i && (
              <div className="border-t border-neutral-100 p-4">
                <Form fields={f.fields} value={row} problems={problems} base={`${path}.${i}`} onChange={(r) => onChange(value.map((x, j) => (j === i ? r : x)))} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div>
        <Button disabled={full} onClick={() => { onChange([...value, Object.fromEntries(Object.entries(f.fields).map(([k, x]) => [k, blank(x)]))]); setOpenRow(value.length); }}>
          + Add {nice(f.label).toLowerCase().replace(/s$/, "")}
        </Button>
      </div>
    </div>
  );
}

// ---------- Sections (page builder) ----------

function BlocksField({ f, path, value, onChange, problems }: { f: Extract<Field, { t: "blocks" }>; path: string; value: Record<string, unknown>[]; onChange: (v: unknown) => void; problems: Problems }) {
  const [openRow, setOpenRow] = useState<number | null>(null);
  const [adding, setAdding] = useState<number | null>(null); // insert position
  const { handle, over, move } = useReorder(value, onChange);
  const hasProblem = (i: number) => Object.keys(problems).some((p) => p === `${path}.${i}` || p.startsWith(`${path}.${i}.`));
  const add = (type: string, at: number) => {
    const row = { type, ...blankOf(BLOCKS[type].fields) };
    onChange([...value.slice(0, at), row, ...value.slice(at)]);
    setOpenRow(at);
    setAdding(null);
  };
  const title = (b: Record<string, unknown>) => {
    const t = ["heading", "quote", "caption"].map((k) => b[k]).find((x) => typeof x === "string" && x);
    return t ? String(t).slice(0, 70) : "";
  };
  return (
    <div className="flex flex-col gap-2" data-path={path}>
      <div>
        <p className="text-sm font-medium">{f.label}</p>
        {f.help && <p className="text-xs text-neutral-500">{f.help}</p>}
        {problems[path] && <p className="text-xs font-medium text-red-700">{problems[path]}</p>}
      </div>
      {value.length === 0 && <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">No sections yet.</p>}
      <ul className="flex flex-col gap-1.5">
        {value.map((b, i) => {
          const def = BLOCKS[String(b.type)];
          return (
            <li key={i} className={cx("rounded-lg border bg-white", over === i ? "border-forest ring-2 ring-forest/30" : hasProblem(i) ? "border-red-300" : "border-neutral-200")}
              onDragOver={handle(i).onDragOver} onDrop={handle(i).onDrop}>
              <div className="flex items-center gap-2 px-2 py-1.5">
                <span {...handle(i)} title="Drag to reorder" className="cursor-grab select-none px-1 text-neutral-400 active:cursor-grabbing">⠿</span>
                <button type="button" className="min-w-0 flex-1 cursor-pointer truncate py-1 text-left text-sm" onClick={() => setOpenRow(openRow === i ? null : i)}>
                  <span className="mr-2 text-neutral-400">{openRow === i ? "▾" : "▸"}</span>
                  <span className="mr-2 rounded bg-lime/40 px-1.5 py-0.5 text-xs font-medium text-forest">{def?.label ?? "Unknown"}</span>
                  {title(b)}
                </button>
                <button type="button" aria-label="Move up" className="cursor-pointer px-1 text-neutral-400 hover:text-neutral-800 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" aria-label="Move down" className="cursor-pointer px-1 text-neutral-400 hover:text-neutral-800 disabled:opacity-30" disabled={i === value.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="cursor-pointer px-1 text-xs text-neutral-500 hover:text-neutral-900" onClick={() => setAdding(i + 1)}>+ Below</button>
                <button type="button" className="cursor-pointer px-1 text-xs text-neutral-500 hover:text-neutral-900" onClick={() => onChange([...value.slice(0, i + 1), structuredClone(b), ...value.slice(i + 1)])}>Copy</button>
                <button type="button" className="cursor-pointer px-1 text-xs text-red-600 hover:text-red-800" onClick={() => { if (confirm("Remove this section?")) onChange(value.filter((_, j) => j !== i)); }}>Remove</button>
              </div>
              {openRow === i && def && (
                <div className="border-t border-neutral-100 p-4">
                  <Form fields={def.fields} value={b} problems={problems} base={`${path}.${i}`} onChange={(r) => onChange(value.map((x, j) => (j === i ? { ...r, type: b.type } : x)))} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div><Button kind="primary" onClick={() => setAdding(value.length)}>+ Add section</Button></div>
      {adding !== null && (
        <Modal title="Add a section" onClose={() => setAdding(null)} wide>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(BLOCKS).map(([type, d]) => (
              <button key={type} type="button" onClick={() => add(type, adding)} className="cursor-pointer rounded-lg border border-neutral-200 p-4 text-left hover:border-forest hover:bg-lime/10">
                <span className="block font-medium">{d.label}</span>
                <span className="mt-1 block text-xs text-neutral-500">{d.about}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------- Rich text ----------

function RichEditor({ value, onChange }: { value: unknown; onChange: (v: unknown) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<string>("");
  const [picking, setPicking] = useState(false);

  // Only rewrite the editor when the value changes from outside (load, discard), never while typing.
  useEffect(() => {
    const html = toHtml(value).replaceAll('src="/files/', `src="${srcUrl("/files/")}`);
    if (ref.current && JSON.stringify(value) !== last.current) {
      ref.current.innerHTML = html;
      last.current = JSON.stringify(value);
    }
  }, [value]);

  const emit = () => {
    if (!ref.current) return;
    const v = fromHtml(ref.current.innerHTML.replaceAll(`src="${srcUrl("/files/")}`, 'src="/files/'));
    last.current = JSON.stringify(v);
    onChange(v);
  };
  const cmd = (c: string, arg?: string) => { ref.current?.focus(); document.execCommand(c, false, arg); emit(); };
  const tools: [string, string][] = [["B", "Bold"], ["I", "Italic"], ["U", "Underline"], ["H", "Heading"], ["¶", "Normal text"], ["•", "Bullet list"], ["1.", "Numbered list"], ["🔗", "Link"], ["🖼", "Image"]];
  const act = (label: string) => {
    if (label === "Image") return setPicking(true);
    if (label === "Link") { const u = prompt("Link address (https://… or /page)"); if (u && /^(https?:|mailto:|tel:|\/)/i.test(u)) cmd("createLink", u); return; }
    const map: Record<string, [string, string?]> = { Bold: ["bold"], Italic: ["italic"], Underline: ["underline"], Heading: ["formatBlock", "h3"], "Normal text": ["formatBlock", "p"], "Bullet list": ["insertUnorderedList"], "Numbered list": ["insertOrderedList"] };
    cmd(...map[label]);
  };
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-300 bg-white focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/15">
      <div className="flex flex-wrap gap-0.5 border-b border-neutral-200 bg-neutral-50 p-1">
        {tools.map(([t, label]) => (
          <button key={label} type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={() => act(label)}
            className={cx("h-8 min-w-8 cursor-pointer rounded px-2 text-sm hover:bg-neutral-200", t === "B" && "font-bold", t === "I" && "italic", t === "U" && "underline")}>{t}</button>
        ))}
      </div>
      <div ref={ref} className="rte px-4 py-3 text-[15px]" contentEditable suppressContentEditableWarning data-placeholder="Start typing…" onInput={emit} onBlur={emit}
        onPaste={(e) => {
          // Paste as clean text, so styles from Word or websites never reach the page.
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }} />
      {picking && (
        <MediaPicker accept="image" onClose={() => setPicking(false)} onPick={(m) => {
          setPicking(false);
          const i = toImage(m[0]);
          cmd("insertHTML", `<img src="${srcUrl(i.src)}" alt="${i.alt.replace(/"/g, "&quot;")}" width="${i.width}" height="${i.height}">`);
        }} />
      )}
    </div>
  );
}
