import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

/**
 * "Let's Talk" enquiries: saved in the CMS (Inbox > Enquiries), then emailed to the addresses in
 * Settings > Enquiry emails and forwarded to CONTACT_WEBHOOK_URL when those are set up.
 */
const FIELDS = {
  name: "Name", email: "Email", city: "City, Country", phone: "Phone no.", company: "Company name", budget: "Budget",
  services: "Services interested", source: "How did they know us", about: "About project",
} as const;
type Key = keyof typeof FIELDS;
const HONEYPOTS = ["comments", "company", "description", "details", "feedback", "message", "notes", "remarks", "subject", "title", "website"];
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Please fill in the required fields.", 400);
  // Bots fill the hidden honeypot inputs: accept silently, save nothing.
  if (HONEYPOTS.some((h) => String(form.get(h) ?? "") !== "")) return NextResponse.json({ ok: true });

  const data = Object.fromEntries(
    Object.entries(FIELDS).map(([k, f]) => [k, String(form.get(f) ?? "").trim().slice(0, k === "about" ? 5000 : 300)]),
  ) as Record<Key, string>;
  if (!data.name || !data.about || !/^\S+@\S+\.\S+$/.test(data.email)) return fail("Please fill in the required fields.", 400);
  if (!process.env.DATABASE_URL) return fail("Form is not connected yet.", 503);

  const payload = await getPayload({ config });
  try {
    await payload.create({ collection: "enquiries", data });
  } catch (err) {
    payload.logger.error({ err, msg: "Could not save enquiry" });
    return fail("Could not send. Please try again.", 500);
  }

  // The enquiry is safe in the CMS, so a failed notification must not look like a failed form.
  const text = Object.entries(FIELDS).map(([k, label]) => `${label}: ${data[k as Key]}`).join("\n");
  const jobs: Promise<unknown>[] = [];
  const { emails } = await payload.findGlobal({ slug: "notifications" });
  if (process.env.RESEND_API_KEY && emails?.length) {
    jobs.push(payload.sendEmail({ to: emails, replyTo: data.email, subject: `New enquiry from ${data.name.replace(/[\r\n]+/g, " ")}`, text }));
  }
  if (process.env.CONTACT_WEBHOOK_URL) {
    jobs.push(
      fetch(process.env.CONTACT_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ form: "lets-talk", ...data }) }).then((r) => {
        if (!r.ok) throw new Error(`Webhook answered ${r.status}`);
      }),
    );
  }
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") payload.logger.error({ err: r.reason, msg: "Enquiry notification failed" });
  return NextResponse.json({ ok: true });
}
