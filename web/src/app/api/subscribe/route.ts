import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

/** Newsletter sign-ups, saved in the CMS (Inbox > Newsletter subscribers). */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const email = String(form?.get("email") ?? "").trim().toLowerCase();
  if (form?.get("website")) return NextResponse.json({ ok: true }); // honeypot
  if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ ok: false }, { status: 400 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ ok: false }, { status: 503 });

  const payload = await getPayload({ config });
  const known = await payload.count({ collection: "subscribers", where: { email: { equals: email } } });
  // Same answer either way, so nobody can test whether an address is subscribed.
  if (!known.totalDocs) await payload.create({ collection: "subscribers", data: { email } });
  return NextResponse.json({ ok: true });
}
