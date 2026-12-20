/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ArrowBackIcon } from "@/components/icons";
import type { Content, Img } from "@/content/site-content";
import { isVideo, pic } from "@/lib/media";
import { PhoneShowcase, Showcase } from "./Showcase";

const h48 = "font-display text-[40px] font-bold uppercase leading-none tracking-[-1px] tablet:text-[48px]";

type Page = Content["studios"];

/** Image or muted looping video, whichever was uploaded. */
function Media({ m, className }: { m: Img | null; className: string }) {
  if (isVideo(m)) return <video src={pic(m)} autoPlay muted loop playsInline className={className} />;
  return <img src={pic(m)} alt={m?.alt ?? ""} className={className} />;
}

function Header({ c }: { c: Page }) {
  // Live: a background Vimeo embed (video 906406138, muted autoplay loop, no controls), letterboxed on black.
  // A video uploaded in the CMS replaces it.
  return (
    <section className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-black">
      {c.video ? (
        <video src={pic(c.video)} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      ) : c.vimeoId ? (
        <iframe
          src={`https://player.vimeo.com/video/${c.vimeoId}?muted=1&autoplay=1&autopause=0&controls=0&loop=1`}
          title={c.title}
          allow="autoplay; fullscreen; picture-in-picture"
          className="pointer-events-none absolute inset-0 size-full border-0"
          tabIndex={-1}
        />
      ) : null}
      <div className="relative flex items-center gap-4">
        <h1 className="whitespace-pre font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">
          <TextReveal text={c.title} y={100} trigger="mount" />
        </h1>
        <Appear from={{ scale: 0.5 }} transition={{ stiffness: 300, damping: 100, delay: 0.3 }} className="relative size-10 tablet:size-14">
          <LottieIcon src="/lottie/c418976f_J2meVyLnyy.json" className="absolute -inset-1/4" />
        </Appear>
      </div>
      <Appear from={{ scale: 0.5, y: 100 }} transition={{ stiffness: 300, damping: 100, delay: 0.4 }} className="absolute bottom-[60px] left-1/2 h-[45px] w-16 -translate-x-1/2">
        <LottieIcon src="/lottie/f8fd3edd_MSLOfWYGLX.json" className="size-full" />
      </Appear>
    </section>
  );
}

function WhatWeDo({ c }: { c: Page }) {
  // From tablet up the first line breaks after its second word.
  const words = c.aboutLine1.split(" ");
  const start = words.slice(0, 2).join(" ");
  const rest = words.slice(2).join(" ");
  return (
    <section className="flex h-screen w-full flex-col gap-12 bg-forest px-5 py-10 tablet:px-[60px]">
      <div className="flex flex-col justify-between gap-8 tablet:flex-row tablet:gap-6">
        <h2 className={`${h48} text-lime tablet:w-[358px] desktop:w-[773px]`}>
          <span className="flex flex-col gap-2">
            <span>{start}<span className="tablet:hidden"> {rest}</span></span>
            <span className="hidden tablet:block">{rest}</span>
            <span>{c.aboutLine2}</span>
          </span>
        </h2>
        <p className="font-display text-[18px] leading-[26px] tracking-[-0.5px] text-lime tablet:w-[269px] tablet:text-[24px] desktop:w-[580px]">
          {c.aboutText}
        </p>
      </div>
      <img src={pic(c.aboutImage)} alt={c.aboutImage?.alt ?? ""} className="h-[266px] w-full rounded-2xl object-cover tablet:h-[232px] desktop:h-[306px]" />
    </section>
  );
}

function ProjectTypes({ c }: { c: Page }) {
  return (
    <section className="flex w-full flex-col gap-4 bg-forest px-5 pb-0 pt-10 max-tablet:h-[1948px] tablet:gap-2.5 tablet:px-[60px] tablet:pb-5 tablet:pt-20 desktop:h-screen desktop:gap-10 desktop:pb-20">
      <h2 className={`${h48} text-lime`}>{c.typesTitle}</h2>
      <p className="self-end [overflow-wrap:anywhere] font-[Inter] text-[18px] leading-[26px] tracking-[-1px] text-lime tablet:w-[314px] tablet:text-[24px] desktop:-mt-[30px] desktop:w-[387px]">
        {c.typesText}
      </p>
      {/* Phone: tiles stick and stack (top 250 + 5px each) with their own colour order; tablet: one column; desktop: one row. */}
      <div className="mt-[116px] flex flex-col gap-6 tablet:mt-[166px] tablet:gap-8 desktop:mt-10 desktop:grid desktop:grid-cols-6 desktop:gap-4">
        {c.types.map((t, i) => [t.label, i + 1] as const).map(([label, n]) => (
          <div
            key={n}
            style={{ top: 245 + n * 5 }}
            className={`sticky flex h-60 items-center justify-center rounded-2xl tablet:static desktop:h-[236px] ${n % 2 ? "bg-sun" : "bg-crimson"} ${n === 3 || n === 6 ? "max-tablet:bg-lime" : ""} ${n === 5 ? "max-tablet:bg-crimson" : ""}`}
          >
            <p className="font-glacial text-[20px] uppercase leading-none tracking-[-1px] text-black tablet:text-[19px] desktop:text-[32px]">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Team({ c }: { c: Page }) {
  return (
    <section className="w-full">
      <div className="relative h-screen w-full overflow-hidden bg-[#090506]">
        <img src={pic(c.lead.photo)} alt={c.lead.photo?.alt ?? c.lead.name} className="absolute inset-0 size-full object-cover" />
        <div className="relative flex h-full flex-col px-5 pt-10 tablet:px-[60px] tablet:pt-20">
          <h2 className={`${h48} text-lime`}>{c.lead.heading}</h2>
          <div className="mt-[139px] flex max-w-[493px] flex-col gap-2 tablet:mt-[83px]">
            <h3 className="font-display text-[44px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[80px] tablet:leading-[72px]">{c.lead.name}</h3>
            <p className="font-display text-[20px] font-medium leading-7 text-white">{c.lead.role}</p>
            <p className="mt-4 font-display text-[24px] font-medium leading-6 tracking-[-1px] text-white">{c.lead.text}</p>
          </div>
        </div>
      </div>
      <div className="flex h-[2408px] w-full flex-col gap-[190px] bg-[#dedede] px-5 py-20 tablet:h-[1896px] tablet:px-[60px] desktop:h-auto desktop:gap-10">
        <h2 className={`${h48} text-crimson`}>{c.teamTitle}</h2>
        <div className="mx-auto grid grid-cols-1 gap-6 tablet:grid-cols-2 tablet:gap-10 desktop:grid-cols-4">
          {c.team.map((m, i) => (
            <div key={i} className="relative flex h-60 w-[180px] flex-col justify-end overflow-hidden rounded-xl p-2 tablet:h-[360px] tablet:w-[250px] tablet:p-6">
              <img src={pic(m.photo)} alt={m.name} className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
              <div className="relative flex flex-col gap-1 tablet:gap-2">
                <p className="font-work text-[32px] font-semibold uppercase leading-6 tablet:leading-[26px] tracking-[-1px] text-lime">{m.name}</p>
                <p className="font-work text-[8px] capitalize leading-[8px] text-lime tablet:text-[16px] tablet:leading-[1.2] tablet:tracking-[-1px]">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BehindTheScenes({ c }: { c: Page }) {
  return (
    <section className="flex w-full flex-col items-center gap-8 bg-forest px-5 pb-[22px] pt-[60px] tablet:h-screen tablet:px-[60px] tablet:pb-[60px]">
      <h2 className={`${h48} text-center text-lime`}>{c.btsTitle}</h2>
      <Media m={c.btsMedia} className="h-[250px] w-full rounded-2xl object-cover tablet:h-[414px]" />
    </section>
  );
}

function BestWork({ c }: { c: Page }) {
  return (
    <section className="relative flex w-full flex-col gap-8 bg-forest px-5 pb-20 pt-20 tablet:min-h-screen tablet:px-[60px] tablet:pb-10 tablet:pt-[60px] desktop:min-h-0 desktop:pb-20 desktop:pt-20">
      <h2 className={`${h48} text-lime`}>{c.workTitle}</h2>
      <div className="mt-[158px] grid grid-cols-1 gap-10 desktop:mt-0 desktop:grid-cols-3">
        {c.work.map((w, i) => {
          const tile = "relative flex h-[207px] items-center justify-center overflow-hidden rounded-2xl bg-sun tablet:h-[108px] desktop:h-[323px]";
          const inner = w.image ? <Media m={w.image} className="absolute inset-0 size-full object-cover" /> : (
            <p className="font-display text-[28px] font-bold uppercase tracking-[-1px] text-black">{w.title}</p>
          );
          return w.link ? <Link key={i} href={w.link} aria-label={w.title} className={tile}>{inner}</Link> : <div key={i} className={tile}>{inner}</div>;
        })}
      </div>
      <Link href={c.workLink} className="mx-auto mt-2 flex h-[42px] w-[206px] shrink-0 items-center tablet:mt-auto desktop:mt-2 justify-center gap-3 rounded-3xl bg-lime font-[Inter] text-[16px] font-semibold text-forest">
        {c.workButton} <ArrowBackIcon className="size-5 rotate-[135deg]" />
      </Link>
    </section>
  );
}

export function Studios({ c }: { c: Page }) {
  return (
    <main className="w-full bg-forest">
      <Header c={c} />
      <WhatWeDo c={c} />
      <Showcase c={c.showcase} />
      <PhoneShowcase c={c.showcase} />
      <ProjectTypes c={c} />
      <Team c={c} />
      <BehindTheScenes c={c} />
      <BestWork c={c} />
      <WhatsAppButton />
    </main>
  );
}
