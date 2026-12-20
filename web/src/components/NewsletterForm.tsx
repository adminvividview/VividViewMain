"use client";
import { useState, type FormEvent } from "react";
import { useSettings } from "./Settings";

type Props = { button?: string; formClass: string; inputClass: string; buttonClass: string };

/** Newsletter sign-up, used in the footer, on the blog page and in posts. Saved to the CMS. */
export function NewsletterForm({ button, formClass, inputClass, buttonClass }: Props) {
  const s = useSettings();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    const res = await fetch("/api/subscribe", { method: "POST", body: new FormData(form) }).catch(() => null);
    if (res?.ok) form.reset();
    setState(res?.ok ? "done" : "error");
  }

  return (
    <form className={formClass} onSubmit={onSubmit}>
      <input type="email" required name="email" placeholder="your@email.com" aria-label="Email" className={inputClass} />
      {/* honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute size-0 opacity-0" defaultValue="" />
      <button type="submit" disabled={state === "sending"} className={buttonClass}>
        <span role="status">{state === "done" ? s.newsletterThanks : state === "error" ? "Try again" : (button ?? s.newsletterButton)}</span>
      </button>
    </form>
  );
}
