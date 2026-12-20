/* eslint-disable @next/next/no-img-element */
import { RichText } from "@/components/RichText";
import type { Content } from "@/content/site-content";
import { pic } from "@/lib/media";

// Spacing and image shapes by position, as on the live page.
const PADDING = ["px-5 pb-[33px] desktop:px-0", "px-5 pb-[33px] pt-[30px] desktop:px-0", "pb-5 pl-4 pr-5 desktop:px-0", "px-5 pb-[59px] pt-[30px] tablet:pb-[33px] desktop:px-0"];
const IMAGE: Record<number, string> = { 1: "aspect-[1.2302] w-[360px] tablet:w-[770px] desktop:w-[946px]" };
const IMAGE_DEFAULT = "aspect-[1.5174] w-[359px] tablet:w-[768px] desktop:w-[977px]";

export function DigitalMarketingHyderabad({ c }: { c: Content["seo-landing"] }) {
  return (
    <main className="flex flex-col items-center bg-forest">
      <div className="flex w-[960px] max-w-full flex-col items-center gap-5 pb-[30px] pt-20">
        <h1 className="text-center font-glacial text-[24px] font-bold uppercase leading-[27px] tracking-[-0.84px] text-lime tablet:text-[53px] tablet:leading-[53px] tablet:tracking-[-1.66px] desktop:text-[64px] desktop:leading-[64px] desktop:tracking-[-2px]">
          {c.titleLine1} <br />
          {c.titleLine2}
        </h1>
      </div>
      {c.sections.map((s, i) => (
        <section key={i} className="contents">
          {s.image && <img src={pic(s.image)} alt={s.image.alt ?? ""} className={`rounded-[30px] object-cover ${IMAGE[i] ?? IMAGE_DEFAULT}`} />}
          <div className={`flex w-[960px] max-w-full flex-col items-start gap-5 ${PADDING[i] ?? PADDING[1]}`}>
            {s.parts.map((p, k) => (
              <div key={k} className="contents">
                {p.heading && <h2 className="w-full font-display text-[32px] font-semibold capitalize leading-[32px] tracking-[-1px] text-lime">{p.heading}</h2>}
                <div className={`flex w-full flex-col font-display text-base font-medium leading-[1.4] text-white ${p.evenLines ? "[text-wrap:balance]" : ""}`}>
                  <RichText value={p.text} classes={{ strong: "font-bold", ul: "list-disc pl-6", ol: "list-decimal pl-6", a: "text-lime underline" }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
