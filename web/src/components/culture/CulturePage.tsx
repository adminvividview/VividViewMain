/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { RichText } from "@/components/RichText";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { CultureEvent } from "@/content/culture";
import { media } from "@/lib/media";

const nav = "font-display text-[20px] font-medium leading-6 text-white";

export function CulturePage({ e, events, title }: { e: CultureEvent; events: CultureEvent[]; title: string }) {
  const i = events.findIndex((x) => x.id === e.id);
  const prev = events[i - 1];
  const next = events[i + 1];
  return (
    <main className="w-full bg-forest px-5 pb-20 pt-20 desktop:px-[60px]">
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-2.5">
        <h1 className="text-center font-glacial text-[52px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">{title}</h1>
        <h2 className="mt-3.5 font-display text-[40px] font-bold capitalize leading-[60px] tracking-[-2px] text-lime tablet:mt-0">{e.name}</h2>
        {e.content && (
          <div className="max-w-[600px]">
            <RichText value={e.content} classes={{ p: "text-justify font-display text-[20px] font-medium leading-6 text-white" }} />
          </div>
        )}
        <div className="mt-8 grid grid-cols-1 gap-6 tablet:mt-[34px] desktop:mt-[22px] desktop:grid-cols-2">
          {e.images.map((img, k) => (
            <img key={k} src={media(img.src)} alt={`${e.name} ${k + 1}`} className={`h-[400px] w-full rounded-lg object-cover desktop:aspect-[528/424] desktop:h-auto ${k > 4 ? "hidden desktop:block" : ""}`} />
          ))}
        </div>
        <div className="flex items-center justify-center gap-2">
          {prev ? <Link href={`/company-culture/${prev.slug}`} className={nav}>‹ {prev.name}</Link> : <span className={nav}>‹</span>}
          {next ? <Link href={`/company-culture/${next.slug}`} className={nav}>{next.name} ›</Link> : <span className={nav}>›</span>}
        </div>
      </div>
      <WhatsAppButton />
    </main>
  );
}
