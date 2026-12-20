/* eslint-disable @next/next/no-img-element */
import { RichText } from "@/components/RichText";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { Blog } from "@/content/blogs";
import { media } from "@/lib/media";

const body = {
  h3: "font-display text-[32px] font-semibold uppercase leading-[1.2] tracking-[-2px] text-white tablet:text-[48px] [&:not(:first-child)]:mt-10",
  h4: "mt-10 font-glacial text-[22px] uppercase leading-[40px] tracking-[-2px] text-white tablet:text-[26px]",
  h5: "mt-8 font-display text-[20px] font-semibold leading-[1.2] text-white",
  p: "mt-5 text-justify font-display text-[16px] font-medium leading-6 text-white first:mt-0 tablet:text-[20px] [li>&]:mt-0",
  ul: "mt-8 flex list-disc flex-col gap-8 pl-[25px] marker:text-white",
  ol: "mt-8 flex list-decimal flex-col gap-8 pl-[25px] marker:text-white",
  li: "text-justify font-display text-[16px] font-medium leading-6 text-white tablet:text-[20px]",
  strong: "font-bold",
  em: "italic",
  a: "text-lime underline",
  img: "mt-5 h-auto max-w-full rounded-lg",
};

/** "Jan 19, 2026" (UTC), as on the live post header. */
const longDate = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/* TODO(CMS): wire both newsletter forms to the newsletter provider (same as footer/blogs index). */
function InlineNewsletter() {
  return (
    <div className="mt-10 flex w-full flex-col items-center justify-center gap-6 rounded-2xl bg-sun px-5 py-16 tablet:h-[400px]">
      <div className="text-center">
        <h2 className="font-[Inter] text-[24px] font-bold leading-none tracking-[-0.96px] text-ink tablet:text-[32px]">Newsletter</h2>
        <h2 className="font-[Inter] text-[24px] font-bold leading-none tracking-[-0.96px] text-crimson tablet:text-[32px]">Subscribe to our newsletter</h2>
      </div>
      <form className="flex w-[280px] flex-col gap-2.5">
        <input type="email" required name="email" placeholder="your@email.com" aria-label="Email" className="h-10 w-full rounded-lg bg-lime px-3 font-[Inter] text-[14px] text-forest outline-none placeholder:text-forest/50" />
        <button type="submit" className="h-10 w-full rounded-lg bg-forest font-[Inter] text-[14px] font-semibold text-lime">Submit</button>
      </form>
    </div>
  );
}

function SideNewsletter() {
  return (
    <aside className="sticky top-20 hidden h-[400px] w-[454px] shrink-0 flex-col items-center justify-center gap-2.5 rounded-2xl bg-sun desktop:flex">
      <h2 className="font-glacial text-[28px] leading-[1.4] text-forest">Newsletter</h2>
      <p className="font-display text-[20px] font-medium leading-6 text-crimson">Subscribe to our newsletter</p>
      <form className="flex w-[280px] flex-col gap-2.5">
        <input type="email" required name="email" placeholder="your@email.com" aria-label="Email" className="h-10 w-full rounded-lg bg-lime px-3 font-[Inter] text-[14px] text-forest outline-none placeholder:text-forest/50" />
        <button type="submit" className="h-10 w-full rounded-lg bg-lime font-[Inter] text-[14px] font-semibold text-forest">Submit</button>
      </form>
    </aside>
  );
}

export function BlogPost({ b }: { b: Blog }) {
  return (
    <main className="w-full bg-forest px-5 pb-20 pt-[60px] tablet:px-[60px]">
      <header className="flex w-full flex-col gap-10 desktop:flex-row">
        <div className="flex flex-1 flex-col gap-[15px]">
          <h1 className="font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">{b.title}</h1>
          <div className="flex gap-2.5 font-display text-[18px] font-medium leading-6 text-lime tablet:text-[20px]">
            <p>{b.author}</p>
            <p>{longDate(b.date)}</p>
          </div>
        </div>
        {b.image && <img src={media(b.image.src)} alt={b.title} className="aspect-[680/337] w-full rounded-lg object-cover desktop:w-[680px] desktop:shrink-0" />}
      </header>

      <div className="mt-[60px] flex w-full items-start gap-10">
        <article className="min-w-0 flex-1">
          {b.content && <RichText value={b.content} classes={body} />}
          {b.content2 && (
            <div className="mt-5">
              <RichText value={b.content2} classes={body} />
            </div>
          )}
          <InlineNewsletter />
        </article>
        <SideNewsletter />
      </div>
      <WhatsAppButton />
    </main>
  );
}
