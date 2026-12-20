"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { lines, type Content } from "@/content/site-content";

const HONEYPOTS = ["comments", "company", "description", "details", "feedback", "message", "notes", "remarks", "subject", "title", "website"];

const wrap = "flex h-10 w-full items-center rounded-[10px] bg-black/15 px-3";
const input = "w-full bg-transparent font-[Inter] text-[14px] text-[#ffeded] outline-none placeholder:text-white/60";
const select = `${input} appearance-none pr-6 [&>option]:text-black`;

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex w-full flex-col gap-2.5 ${className}`}>
      <h6 className="font-display text-[14px] font-medium leading-none tracking-[-0.5px] text-white">{label}</h6>
      {children}
    </label>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="pointer-events-none -ml-5 size-4 shrink-0 text-white/60" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** "Drop In Your Details" form: same fields, names and options as the live Framer form. */
export function EnquiryForm({ c }: { c: Content["lets-talk"]["form"] }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; // React clears currentTarget after the first await
    setState("sending");
    const res = await fetch("/api/lets-talk", { method: "POST", body: new FormData(form) }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && json.ok) {
      setState("sent");
      form.reset();
    } else {
      setError(json.error ?? "Could not send. Please try again.");
      setState("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-6 rounded-2xl bg-crimson p-8">
      <h1 className="font-display text-[40px] font-bold capitalize leading-10 tracking-[-2px] text-sun tablet:text-[48px] tablet:leading-[60px] desktop:text-[40px]">{c.title}</h1>
      <div className="hidden h-0.5 w-[444px] max-w-full border-t border-dashed border-lime/40 desktop:block" />

      <div className="flex flex-col gap-6 tablet:flex-row">
        <Field label={c.name.label}><div className={wrap}><input required name="Name" placeholder={c.name.placeholder} className={input} /></div></Field>
        <Field label={c.email.label}><div className={wrap}><input required type="email" name="Email" placeholder={c.email.placeholder} className={input} /></div></Field>
      </div>
      <div className="flex flex-col gap-6 tablet:flex-row">
        <Field label={c.city.label}><div className={wrap}><input required name="City, Country" placeholder={c.city.placeholder} className={input} /></div></Field>
        <Field label={c.phone.label}><div className={wrap}><input required type="tel" name="Phone no." placeholder={c.phone.placeholder} className={input} /></div></Field>
      </div>
      <div className="flex flex-col gap-6 tablet:flex-row">
        <Field label={c.company.label}><div className={wrap}><input required name="Company name" placeholder={c.company.placeholder} className={input} /></div></Field>
        <Field label={c.budget.label}>
          <div className={wrap}>
            <select required name="Budget" defaultValue="" className={select}>
              <option value="" disabled>{c.budget.placeholder}</option>
              {lines(c.budgets).map((o) => <option key={o}>{o}</option>)}
            </select>
            <Chevron />
          </div>
        </Field>
      </div>
      <div className="flex flex-col gap-6 tablet:flex-row">
        <Field label={c.services.label}><div className={wrap}><input required name="Services interested" placeholder={c.services.placeholder} className={input} /></div></Field>
        <Field label={c.source.label}>
          <div className={wrap}>
            <select name="How did they know us" defaultValue="" className={select}>
              <option value="" disabled>{c.source.placeholder}</option>
              {lines(c.sources).map((o) => <option key={o}>{o}</option>)}
            </select>
            <Chevron />
          </div>
        </Field>
      </div>
      <Field label={c.about.label}>
        <div className="w-full rounded-[10px] bg-black/15 p-3">
          <textarea required name="About project" placeholder={c.about.placeholder} className={`${input} block h-[76px] resize-none leading-[1.2]`} />
        </div>
      </Field>

      {/* honeypots, as on the live form */}
      <div aria-hidden className="absolute size-0 overflow-hidden opacity-0">
        {HONEYPOTS.map((h) => <input key={h} name={h} tabIndex={-1} autoComplete="one-time-code" defaultValue="" />)}
      </div>

      <button
        type="submit"
        disabled={state === "sending"}
        className="h-10 w-full rounded-3xl bg-lime font-[Inter] text-[14px] font-semibold tracking-[-0.5px] text-forest transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {state === "sending" ? "Sending…" : state === "sent" ? c.thanks : c.button}
      </button>
      {state === "error" && <p className="-mt-3 font-[Inter] text-[14px] text-sun">{error}</p>}
    </form>
  );
}
