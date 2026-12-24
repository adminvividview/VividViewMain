import Link from "next/link";
import type { ReactNode } from "react";
import type { RichText as RichTextData } from "@/content/projects";
import { RichText } from "@/components/RichText";
import { media } from "@/lib/media";

/**
 * Draws the sections built in the CMS (the "blocks" fields; types listed in src/server/schema.ts BLOCKS).
 * Used by pages made in the CMS and below the content of the original pages ("Extra sections").
 */
type Img = { src: string; alt?: string; width?: number; height?: number } | null | undefined;
type Block = { type: string } & Record<string, unknown>;

const BG: Record<string, string> = {
  forest: "bg-forest text-white",
  white: "bg-white text-ink",
  lime: "bg-lime text-forest",
  sun: "bg-sun text-crimson",
  ink: "bg-ink text-white",
  crimson: "bg-crimson text-sun",
};
// Button colours that stand out on each background.
const BTN: Record<string, string> = {
  forest: "bg-lime text-forest",
  white: "bg-forest text-lime",
  lime: "bg-forest text-lime",
  sun: "bg-crimson text-sun",
  ink: "bg-lime text-ink",
  crimson: "bg-sun text-crimson",
};
const muted = "opacity-75";
const str = (v: unknown) => (typeof v === "string" ? v : "");
const isVideo = (src: string) => /\.(mp4|webm|mov)(\?|$)/i.test(src);

function Media({ m, className, cover }: { m: Img; className?: string; cover?: boolean }) {
  if (!m?.src) return null;
  const fit = cover ? "h-full w-full object-cover" : "h-auto w-full";
  if (isVideo(m.src)) return <video src={media(m.src)} autoPlay muted loop playsInline className={`${fit} ${className ?? ""}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media(m.src)} alt={m.alt ?? ""} width={m.width || undefined} height={m.height || undefined} loading="lazy" className={`${fit} ${className ?? ""}`} />;
}

function Btn({ text, link, bg }: { text: string; link: string; bg: string }) {
  if (!text || !link) return null;
  const cls = `inline-flex h-12 items-center rounded-full px-7 font-display text-base font-semibold transition hover:scale-[1.03] ${BTN[bg] ?? BTN.forest}`;
  return link.startsWith("/") ? <Link href={link} className={cls}>{text}</Link> : <a href={link} target="_blank" rel="noopener" className={cls}>{text}</a>;
}

function Section({ bg, children, className = "", wide }: { bg: string; children: ReactNode; className?: string; wide?: boolean }) {
  return (
    <section className={`${BG[bg] ?? BG.forest} ${className}`}>
      <div className={`mx-auto ${wide ? "" : "max-w-[1200px] px-5 tablet:px-10"} py-16 tablet:py-24`}>{children}</div>
    </section>
  );
}

const H = ({ children, big }: { children: ReactNode; big?: boolean }) =>
  children ? <h2 className={`font-display font-bold leading-[1.05] tracking-tight ${big ? "text-5xl tablet:text-7xl" : "text-3xl tablet:text-5xl"}`}>{children}</h2> : null;

const prose = { p: "mb-4 text-lg leading-relaxed last:mb-0", h3: "mb-3 mt-8 font-display text-2xl font-bold", h4: "mb-2 mt-6 text-xl font-semibold", ul: "mb-4 list-disc pl-6 text-lg", ol: "mb-4 list-decimal pl-6 text-lg", li: "mb-1", a: "underline underline-offset-2", img: "my-6 rounded-xl" };

/** YouTube / Vimeo page address → embeddable player address, or null. */
function embed(url: string) {
  const yt = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

function One({ b }: { b: Block }) {
  const bg = str(b.background) || "forest";
  switch (b.type) {
    case "hero":
      return (
        <section className={`relative flex min-h-[80vh] items-end overflow-hidden ${BG[bg] ?? BG.forest}`}>
          {(b.media as Img)?.src && (
            <div className="absolute inset-0">
              <Media m={b.media as Img} cover />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            </div>
          )}
          <div className={`relative mx-auto w-full max-w-[1200px] px-5 pb-16 pt-40 tablet:px-10 tablet:pb-24 ${(b.media as Img)?.src ? "text-white" : ""}`}>
            <H big>{str(b.heading)}</H>
            {str(b.text) && <p className="mt-6 max-w-2xl whitespace-pre-line text-lg tablet:text-xl">{str(b.text)}</p>}
            {str(b.buttonText) && <div className="mt-8"><Btn text={str(b.buttonText)} link={str(b.buttonLink)} bg={bg} /></div>}
          </div>
        </section>
      );
    case "text":
      return (
        <Section bg={bg}>
          <div className={`max-w-3xl ${b.align === "center" ? "mx-auto text-center" : ""}`}>
            {str(b.heading) && <div className="mb-8"><H>{str(b.heading)}</H></div>}
            <RichText value={b.body as RichTextData} classes={prose} />
          </div>
        </Section>
      );
    case "imageText":
      return (
        <Section bg={bg}>
          <div className="grid items-center gap-10 tablet:grid-cols-2 tablet:gap-16">
            <div className={`overflow-hidden rounded-2xl ${b.side === "right" ? "tablet:order-2" : ""}`}><Media m={b.media as Img} /></div>
            <div>
              <H>{str(b.heading)}</H>
              <div className="mt-6"><RichText value={b.body as RichTextData} classes={prose} /></div>
              {str(b.buttonText) && <div className="mt-8"><Btn text={str(b.buttonText)} link={str(b.buttonLink)} bg={bg} /></div>}
            </div>
          </div>
        </Section>
      );
    case "image":
      return (
        <Section bg={bg} wide={b.width === "full"}>
          <figure>
            <div className={b.width === "full" ? "" : "overflow-hidden rounded-2xl"}><Media m={b.media as Img} /></div>
            {str(b.caption) && <figcaption className={`mt-3 text-sm ${muted} ${b.width === "full" ? "px-5 tablet:px-10" : ""}`}>{str(b.caption)}</figcaption>}
          </figure>
        </Section>
      );
    case "gallery": {
      const cols = { "2": "tablet:grid-cols-2", "3": "tablet:grid-cols-3", "4": "tablet:grid-cols-2 desktop:grid-cols-4" }[str(b.columns)] ?? "tablet:grid-cols-3";
      return (
        <Section bg={bg}>
          {str(b.heading) && <div className="mb-10"><H>{str(b.heading)}</H></div>}
          <div className={`grid grid-cols-1 gap-4 ${cols}`}>
            {((b.images as Img[]) ?? []).map((m, i) => <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl"><Media m={m} cover /></div>)}
          </div>
        </Section>
      );
    }
    case "video": {
      const src = embed(str(b.url));
      return (
        <Section bg={bg}>
          {str(b.heading) && <div className="mb-10"><H>{str(b.heading)}</H></div>}
          <div className="aspect-video overflow-hidden rounded-2xl bg-black">
            {(b.file as Img)?.src ? <video src={media((b.file as Img)!.src)} controls playsInline className="h-full w-full" />
              : src ? <iframe src={src} title={str(b.heading) || "Video"} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" className="h-full w-full" /> : null}
          </div>
        </Section>
      );
    }
    case "cards":
      return (
        <Section bg={bg}>
          {str(b.heading) && <H>{str(b.heading)}</H>}
          {str(b.intro) && <p className={`mt-4 max-w-2xl text-lg ${muted}`}>{str(b.intro)}</p>}
          <div className="mt-10 grid gap-5 tablet:grid-cols-2 desktop:grid-cols-3">
            {((b.items as Record<string, unknown>[]) ?? []).map((c, i) => {
              const inner = (
                <>
                  {(c.image as Img)?.src && <div className="aspect-[4/3] overflow-hidden"><Media m={c.image as Img} cover /></div>}
                  <div className="p-6">
                    <h3 className="font-display text-2xl font-bold">{str(c.title)}</h3>
                    {str(c.text) && <p className={`mt-3 whitespace-pre-line ${muted}`}>{str(c.text)}</p>}
                  </div>
                </>
              );
              const cls = "block overflow-hidden rounded-2xl bg-current/5 ring-1 ring-current/15";
              const link = str(c.link);
              return link ? <Link key={i} href={link} className={`${cls} transition hover:ring-current/40`}>{inner}</Link> : <div key={i} className={cls}>{inner}</div>;
            })}
          </div>
        </Section>
      );
    case "stats":
      return (
        <Section bg={bg}>
          {str(b.heading) && <div className="mb-12"><H>{str(b.heading)}</H></div>}
          <dl className="grid grid-cols-2 gap-8 desktop:grid-cols-4">
            {((b.items as Record<string, unknown>[]) ?? []).map((s, i) => (
              <div key={i}><dt className="font-display text-5xl font-bold tablet:text-6xl">{str(s.value)}</dt><dd className={`mt-2 ${muted}`}>{str(s.label)}</dd></div>
            ))}
          </dl>
        </Section>
      );
    case "faq":
      return (
        <Section bg={bg}>
          <div className="mx-auto max-w-3xl">
            {str(b.heading) && <div className="mb-10"><H>{str(b.heading)}</H></div>}
            {((b.items as Record<string, unknown>[]) ?? []).map((q, i) => (
              <details key={i} className="group border-b border-current/20 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold">
                  {str(q.question)}<span className="text-2xl transition group-open:rotate-45">+</span>
                </summary>
                <p className={`mt-4 whitespace-pre-line text-lg ${muted}`}>{str(q.answer)}</p>
              </details>
            ))}
          </div>
        </Section>
      );
    case "cta":
      return (
        <Section bg={bg}>
          <div className="mx-auto max-w-3xl text-center">
            <H big>{str(b.heading)}</H>
            {str(b.text) && <p className={`mx-auto mt-6 max-w-xl whitespace-pre-line text-lg ${muted}`}>{str(b.text)}</p>}
            <div className="mt-10"><Btn text={str(b.buttonText)} link={str(b.buttonLink)} bg={bg} /></div>
          </div>
        </Section>
      );
    case "quote":
      return (
        <Section bg={bg}>
          <figure className="mx-auto max-w-4xl text-center">
            <blockquote className="font-display text-3xl font-semibold leading-snug tablet:text-4xl">“{str(b.quote)}”</blockquote>
            {(str(b.author) || (b.photo as Img)?.src) && (
              <figcaption className="mt-8 flex items-center justify-center gap-4">
                {(b.photo as Img)?.src && <div className="size-14 overflow-hidden rounded-full"><Media m={b.photo as Img} cover /></div>}
                <span className="text-left"><span className="block font-semibold">{str(b.author)}</span>{str(b.role) && <span className={`text-sm ${muted}`}>{str(b.role)}</span>}</span>
              </figcaption>
            )}
          </figure>
        </Section>
      );
    case "buttons":
      return (
        <Section bg={bg} className="[&>div]:py-10">
          <div className={`flex flex-wrap gap-4 ${b.align === "left" ? "" : "justify-center"}`}>
            {((b.items as Record<string, unknown>[]) ?? []).map((x, i) => <Btn key={i} text={str(x.text)} link={str(x.link)} bg={bg} />)}
          </div>
        </Section>
      );
    case "spacer":
      return <div aria-hidden className={`${BG[bg] ?? BG.forest} ${{ s: "h-10", m: "h-20", l: "h-40" }[str(b.size)] ?? "h-20"}`} />;
    default:
      return null;
  }
}

export function Blocks({ value }: { value: unknown }) {
  if (!Array.isArray(value) || !value.length) return null;
  return <>{(value as Block[]).map((b, i) => <One key={i} b={b} />)}</>;
}
