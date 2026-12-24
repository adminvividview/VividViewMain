"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, prefetch } from "./api";
import { Loading, Toasts, cx } from "./ui";

type Me = { id: number; email: string; name: string };
const MeCtx = createContext<Me | null>(null);
export const useMe = () => useContext(MeCtx);

const NAV = [
  ["/admin", "Dashboard"],
  ["/admin/projects", "Projects"],
  ["/admin/blog", "Blog"],
  ["/admin/culture", "Culture"],
  ["/admin/pages", "Pages"],
  ["/admin/media", "Media library"],
  ["/admin/inbox", "Inbox"],
  ["/admin/settings", "Settings"],
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const path = usePathname();
  const [err, setErr] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    api<{ admin: Me | null; stage?: string }>("me").catch((e: Error) => { setErr(e.message); return null; }).then((m) => {
      if (!m) return;
      if (m.stage === "full" && m.admin) {
        setMe(m.admin);
        // Load every screen's list now, so opening a tab shows it at once.
        prefetch("dashboard", "items/project", "items/post", "items/culture", "items/custom", "pages", "inbox", "settings");
      }
      else window.location.href = "/admin/login";
    });
  }, [attempt]);
  // Children stay rendered (hidden) while the login is checked, so Next can still see every segment.
  if (!me) return (
    <>
      <div className="flex min-h-screen items-center justify-center">{err ? <Loading error={err} retry={() => { setErr(null); setAttempt((a) => a + 1); }} /> : <span className="text-sm text-neutral-500">Loading…</span>}</div>
      <div hidden>{children}</div>
    </>
  );

  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <MeCtx value={me}>
      <Toasts>
        <div className="flex min-h-screen">
          <nav className="sticky top-0 flex h-screen w-56 shrink-0 flex-col bg-forest px-3 py-5 text-white">
            <Link href="/admin" className="mb-6 px-3 text-lg font-semibold tracking-tight">Vivid View <span className="font-normal text-lime">CMS</span></Link>
            <ul className="flex flex-col gap-0.5">
              {NAV.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className={cx("block rounded-lg px-3 py-2 text-sm", active(href) ? "bg-white/15 font-medium" : "text-white/80 hover:bg-white/10")}>{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto border-t border-white/15 px-3 pt-4 text-xs text-white/70">
              <p className="truncate" title={me.email}>{me.name || me.email}</p>
              <div className="mt-2 flex gap-3">
                <a href="/" target="_blank" className="hover:text-white">View site ↗</a>
                <button type="button" className="cursor-pointer hover:text-white" onClick={async () => { await api("auth/logout", "POST"); window.location.href = "/admin/login"; }}>Sign out</button>
              </div>
            </div>
          </nav>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </Toasts>
    </MeCtx>
  );
}

export function Header({ title, children, back }: { title: ReactNode; children?: ReactNode; back?: [string, string] }) {
  return (
    <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center gap-3 border-b border-neutral-200 bg-white/95 px-6 py-3 backdrop-blur">
      <div className="min-w-0 flex-1">
        {back && <Link href={back[0]} className="text-xs text-neutral-500 hover:underline">← {back[1]}</Link>}
        <h1 className="truncate text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}
