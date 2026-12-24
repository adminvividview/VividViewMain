"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/admin/api";
import { Button, PasswordInput } from "@/admin/ui";

type Step = "password" | "code" | "setup" | "recovery";

const input = "h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-[15px] outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

export default function Login() {
  const [step, setStep] = useState<Step>("password");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<{ qr: string; secret: string } | null>(null);
  const [recovery, setRecovery] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<{ admin: unknown; stage?: string }>("me").then((m) => {
      if (m.stage === "full") window.location.href = "/admin";
      else if (m.stage === "code") setStep("code");
      else if (m.stage === "setup") setStep("setup");
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (step === "setup" && !setup) api<{ qr: string; secret: string }>("auth/setup").then(setSetup).catch((e) => { setError(e.message); setStep("password"); });
  }, [step, setup]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try { await fn(); } catch (e) { setError(e instanceof ApiError ? e.message : "Something went wrong."); } finally { setBusy(false); }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "password") run(async () => { const r = await api<{ next: Step }>("auth/login", "POST", { email, password }); setPassword(""); setStep(r.next); });
    if (step === "code") run(async () => { await api("auth/code", "POST", { code }); window.location.href = "/admin"; });
    if (step === "setup") run(async () => { const r = await api<{ recovery: string[] }>("auth/setup", "POST", { code }); setRecovery(r.recovery); setStep("recovery"); });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-forest p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-neutral-500">Vivid View</p>
        <h1 className="mb-6 text-2xl font-semibold">
          {{ password: "Sign in to the CMS", code: "Enter your code", setup: "Set up your authenticator app", recovery: "Save your recovery codes" }[step]}
        </h1>

        {step === "password" && (
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-medium">Email<input className={input} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">Password<PasswordInput className={input} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          </div>
        )}

        {step === "code" && (
          <label className="flex flex-col gap-1.5 text-sm">
            <span>Open your authenticator app and type the 6-digit code for <b>Vivid View CMS</b>. Lost your phone? Type one of your recovery codes instead.</span>
            <input className={`${input} mt-2 text-center text-xl tracking-[0.3em]`} autoFocus inputMode="text" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
        )}

        {step === "setup" && (
          <div className="flex flex-col gap-3 text-sm">
            <p>For extra safety, every sign-in also needs a code from your phone.</p>
            <ol className="ml-5 list-decimal space-y-1 text-neutral-700">
              <li>Install <b>Google Authenticator</b> or <b>Microsoft Authenticator</b> on your phone.</li>
              <li>In the app, tap <b>+</b> and scan this code.</li>
              <li>Type the 6-digit code the app shows.</li>
            </ol>
            {setup ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={setup.qr} alt="QR code for the authenticator app" className="mx-auto size-48" />
                <details className="text-xs text-neutral-500"><summary className="cursor-pointer">Can&apos;t scan? Type this key instead</summary><code className="mt-1 block break-all rounded bg-neutral-100 p-2">{setup.secret}</code></details>
              </>
            ) : <div className="mx-auto size-48 animate-pulse rounded bg-neutral-100" />}
            <input className={`${input} text-center text-xl tracking-[0.3em]`} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" required value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
        )}

        {step === "recovery" && (
          <div className="flex flex-col gap-3 text-sm">
            <p>If you ever lose your phone, each of these codes lets you sign in once. <b>Write them down or save them somewhere safe now.</b> They will not be shown again.</p>
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-neutral-100 p-3 font-mono text-[15px]">{recovery.map((c) => <span key={c}>{c}</span>)}</div>
            <div className="flex gap-2">
              <Button onClick={() => navigator.clipboard.writeText(recovery.join("\n"))}>Copy</Button>
              <Button onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`Vivid View CMS recovery codes\n\n${recovery.join("\n")}\n`])); a.download = "vivid-view-cms-recovery-codes.txt"; a.click(); }}>Download</Button>
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} /> I have saved these codes</label>
          </div>
        )}

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        {step === "recovery" ? (
          <Button kind="primary" className="mt-6 h-11 w-full" disabled={!saved} onClick={() => (window.location.href = "/admin")}>Go to the CMS</Button>
        ) : (
          <Button kind="primary" type="submit" busy={busy} className="mt-6 h-11 w-full">{step === "password" ? "Continue" : "Verify"}</Button>
        )}
        {(step === "code" || step === "setup") && (
          <button type="button" className="mt-3 w-full cursor-pointer text-center text-sm text-neutral-500 hover:underline" onClick={() => { api("auth/logout", "POST"); setStep("password"); setCode(""); setSetup(null); }}>Start again</button>
        )}
      </form>
    </main>
  );
}
