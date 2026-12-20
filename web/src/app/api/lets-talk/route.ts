import { NextResponse } from "next/server";

/**
 * "Let's Talk" enquiry form endpoint (replaces Framer's form backend).
 * Forwards the submission as JSON to CONTACT_WEBHOOK_URL (e.g. an email/CRM webhook).
 * Until that is configured it answers 503 so the form never pretends to have sent.
 */
const FIELDS = ["Name", "Email", "City, Country", "Phone no.", "Company name", "Budget", "Services interested", "How did they know us", "About project"] as const;
const HONEYPOTS = ["comments", "company", "description", "details", "feedback", "message", "notes", "remarks", "subject", "title", "website"];

export async function POST(req: Request) {
  const form = await req.formData();
  // Bots fill the hidden honeypot inputs: accept silently, send nothing.
  if (HONEYPOTS.some((h) => String(form.get(h) ?? "") !== "")) return NextResponse.json({ ok: true });

  const data = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "").trim().slice(0, 5000)]));
  if (!data.Name || !data.Email || !data["About project"]) {
    return NextResponse.json({ ok: false, error: "Please fill in the required fields." }, { status: 400 });
  }

  const target = process.env.CONTACT_WEBHOOK_URL;
  if (!target) return NextResponse.json({ ok: false, error: "Form is not connected yet." }, { status: 503 });

  const res = await fetch(target, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ form: "lets-talk", ...data }) });
  if (!res.ok) return NextResponse.json({ ok: false, error: "Could not send. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
