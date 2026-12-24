import { NextResponse } from "next/server";
import { connected, sql } from "@/server/db";

/** Newsletter sign-ups, saved in the CMS (Inbox > Newsletter). */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const email = String(form?.get("email") ?? "").trim().toLowerCase();
  if (form?.get("website")) return NextResponse.json({ ok: true }); // honeypot
  if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ ok: false }, { status: 400 });
  if (!connected) return NextResponse.json({ ok: false }, { status: 503 });
  // Same answer either way, so nobody can test whether an address is subscribed.
  await sql`INSERT INTO cms_subscribers (email) VALUES (${email}) ON CONFLICT (email) DO NOTHING`;
  return NextResponse.json({ ok: true });
}
