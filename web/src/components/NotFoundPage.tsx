import Link from "next/link";
import { getPage } from "@/lib/cms";

export async function NotFoundPage() {
  const s = await getPage("settings");
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-forest px-5 text-center">
      <p className="font-glacial text-[120px] leading-none tracking-[-6px] text-sun tablet:text-[220px]">404</p>
      <h1 className="font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">{s.notFoundTitle}</h1>
      <p className="max-w-[480px] font-display text-[18px] font-medium leading-6 text-white tablet:text-[20px]">{s.notFoundText}</p>
      <Link href="/" className="flex h-12 items-center rounded-3xl bg-lime px-6 font-sans text-base font-semibold text-forest no-underline">{s.notFoundButton}</Link>
    </main>
  );
}
