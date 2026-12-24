"use client";
import { useState } from "react";
import { api, useApi } from "@/admin/api";
import { Header } from "@/admin/Shell";
import { Button, Loading, PasswordInput, useToast, when } from "@/admin/ui";

type Admin = { id: number; email: string; name: string; totp_enabled: boolean; created_at: string };
type S = { emails: string[]; admins: Admin[]; me: number; email: boolean; storage: string };
const input = "h-9 w-full rounded-lg border border-neutral-300 px-3 text-sm";
const Card = ({ title, children, help }: { title: string; help?: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-neutral-200 bg-white p-5"><h2 className="font-semibold">{title}</h2>{help && <p className="mb-3 mt-1 text-sm text-neutral-500">{help}</p>}<div className="mt-3">{children}</div></section>
);

export default function Settings() {
  const toast = useToast();
  const { data: s, reload, error } = useApi<S>("settings");
  const [emails, setEmails] = useState<string | null>(null);
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [add, setAdd] = useState({ name: "", email: "", password: "" });
  const load = reload;
  const run = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); toast(ok); return true; } catch (e) { toast((e as Error).message, true); return false; } };
  if (!s) return <><Header title="Settings" /><Loading error={error} retry={reload} /></>;

  return (
    <>
      <Header title="Settings" />
      <div className="grid max-w-5xl gap-5 px-6 py-6 lg:grid-cols-2">
        <Card title="Enquiry emails" help={s.email ? "Who gets an email when someone sends the Let's talk form. One address per line." : "Emails are switched off until RESEND_API_KEY is set. Enquiries still arrive in the Inbox."}>
          <textarea value={emails ?? s.emails.join("\n")} onChange={(e) => setEmails(e.target.value)} rows={4} className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
          <Button className="mt-2" onClick={() => run(() => api("settings/emails", "PUT", { emails: (emails ?? s.emails.join("\n")).split(/[\s,]+/) }), "Saved.")}>Save</Button>
        </Card>
        <Card title="Your password" help="At least 12 characters. A few random words work well.">
          <form className="flex flex-col gap-2" onSubmit={async (e) => {
            e.preventDefault();
            if (pw.next !== pw.again) return toast("The new passwords do not match.", true);
            if (await run(() => api("account/password", "POST", { current: pw.current, next: pw.next }), "Password changed.")) setPw({ current: "", next: "", again: "" });
          }}>
            <PasswordInput autoComplete="current-password" placeholder="Current password" className={input} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <PasswordInput autoComplete="new-password" placeholder="New password" className={input} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            <PasswordInput autoComplete="new-password" placeholder="New password again" className={input} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
            <Button type="submit" className="self-start">Change password</Button>
          </form>
        </Card>
        <Card title="Logins" help="Everyone signs in with a password and a code from an authenticator app.">
          <ul className="mb-4 flex flex-col divide-y divide-neutral-100 text-sm">
            {s.admins.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 py-2">
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{a.name || a.email}{a.id === s.me && " (you)"}</span><span className="text-xs text-neutral-500">{a.email} · {a.totp_enabled ? "app set up" : "app not set up yet"} · since {when(a.created_at)}</span></span>
                {a.id !== s.me && <>
                  <Button kind="ghost" onClick={() => confirm(`Reset the authenticator app of ${a.email}? They set it up again at their next sign-in.`) && run(() => api(`admins/${a.id}/reset-app`, "POST").then(load), "Reset. They set up the app again at their next sign-in.")}>Reset app</Button>
                  <Button kind="danger" onClick={() => confirm(`Remove the login of ${a.email}?`) && run(() => api(`admins/${a.id}`, "DELETE").then(load), "Removed.")}>Remove</Button>
                </>}
              </li>
            ))}
          </ul>
          <form className="flex flex-col gap-2 border-t border-neutral-100 pt-4" onSubmit={async (e) => {
            e.preventDefault();
            if (await run(() => api("admins", "POST", add).then(load), "Login added. Give them the password in person; they set up the app at first sign-in.")) setAdd({ name: "", email: "", password: "" });
          }}>
            <p className="text-sm font-medium">Add a login</p>
            <input placeholder="Name" className={input} value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} />
            <input type="email" placeholder="Email" className={input} value={add.email} onChange={(e) => setAdd({ ...add, email: e.target.value })} />
            <PasswordInput autoComplete="new-password" placeholder="First password (12+ characters)" className={input} value={add.password} onChange={(e) => setAdd({ ...add, password: e.target.value })} />
            <Button type="submit" className="self-start">Add</Button>
          </form>
        </Card>
        <Card title="About">
          <p className="text-sm text-neutral-600">Uploaded files are stored on {s.storage}. Changes made by Claude arrive as drafts and wait on the dashboard until someone publishes them.</p>
        </Card>
      </div>
    </>
  );
}
