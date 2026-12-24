"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "plain" | "danger" | "ghost"; busy?: boolean };
export function Button({ kind = "plain", busy, className, children, disabled, ...p }: BtnProps) {
  return (
    <button
      type="button"
      {...p}
      disabled={disabled || busy}
      className={cx(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        kind === "primary" && "bg-forest text-white hover:bg-[#0a3a16]",
        kind === "plain" && "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100",
        kind === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
        kind === "ghost" && "text-neutral-600 hover:bg-neutral-100",
        className,
      )}
    >
      {busy ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
}

const STATUS = {
  published: ["Live", "bg-green-100 text-green-800"],
  changed: ["Live, with unpublished changes", "bg-amber-100 text-amber-800"],
  draft: ["Draft, not on the site", "bg-neutral-200 text-neutral-700"],
} as const;
export function StatusBadge({ status, short }: { status: keyof typeof STATUS; short?: boolean }) {
  const [label, cls] = STATUS[status];
  return <span className={cx("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium", cls)}>{short ? label.split(",")[0] : label}</span>;
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label={title} className={cx("flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl bg-white shadow-xl", wide ? "max-w-5xl" : "max-w-lg")}>
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3">
          <h2 className="text-base font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded p-1 text-xl leading-none text-neutral-500 hover:bg-neutral-100">×</button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

type Toast = { id: number; text: string; bad?: boolean };
const ToastCtx = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function Toasts({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const add = useCallback((text: string, bad?: boolean) => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, text, bad }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), bad ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx value={add}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col gap-2" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={cx("rounded-lg px-4 py-2.5 text-sm text-white shadow-lg", t.bad ? "bg-red-700" : "bg-neutral-900")}>{t.text}</div>
        ))}
      </div>
    </ToastCtx>
  );
}

export const when = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "";

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">{children}</div>;
}

/** Password box with a Show/Hide button. */
export function PasswordInput({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input {...p} type={show ? "text" : "password"} className={cx(className, "pr-16")} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
        className="absolute inset-y-0 right-0 cursor-pointer px-3 text-xs font-medium text-neutral-500 hover:text-neutral-900">
        {show ? "Hide" : "Show"}
      </button>
    </span>
  );
}

/** "Loading…", or what went wrong with a Try again button (never a silent endless spinner). */
export function Loading({ error, retry }: { error?: string | null; retry?: () => unknown }) {
  if (error)
    return (
      <div className="m-6 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        <span>Could not load this: {error}</span>
        {retry && <Button onClick={() => retry()}>Try again</Button>}
      </div>
    );
  return <p className="p-6 text-sm text-neutral-500">Loading…</p>;
}
