"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Appear } from "@/components/motion/Appear";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { Content, Img } from "@/content/site-content";
import type { ClientLogo } from "@/lib/cms";
import { isVideo, media, pic } from "@/lib/media";
import { Physics } from "./Physics";

type Page = Content["who"];

/** Framer scroll-speed parallax: speed 130 → y = -0.3·scrollY, 125 → -0.25·scrollY. */
function useSpeed(speed: number) {
  const { scrollY } = useScroll();
  return useTransform(scrollY, (v) => -v * (speed - 100) / 100);
}

const glacial = "font-glacial uppercase tracking-[-2px] text-lime";

/* ---------------- Hero ---------------- */
/** Framer "Animated Images 1–4": each card swaps its photo on a timer (variant cycle, instant swap). */
function CyclingImage({ imgs, ms, className }: { imgs: (Img | null)[]; ms: number; className: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % imgs.length), ms);
    return () => clearInterval(t);
  }, [imgs.length, ms]);
  return (
    <div className={`relative overflow-hidden rounded ${className}`}>
      {imgs.map((f, k) => (
        <img key={k} src={pic(f)} alt="" className="absolute inset-0 size-full object-cover" style={{ visibility: k === i ? "visible" : "hidden" }} />
      ))}
    </div>
  );
}

function HeroStrip({ sets }: { sets: Page["photoSets"] }) {
  // Framer Ticker: direction right, speed 100px/s, gap 48, padding-top 64, items aligned to top.
  const set = (k: string) =>
    sets.map((f, i) =>
      i % 2 === 0 ? (
        <li key={k + i} className="shrink-0">
          <CyclingImage imgs={f.photos} ms={Math.max(100, f.speed)} className="h-[312px] w-[232px]" />
        </li>
      ) : (
        <li key={k + i} className="flex h-[800px] shrink-0 flex-col">
          <div className="flex-1" />
          <CyclingImage imgs={f.photos} ms={Math.max(100, f.speed)} className="h-[256px] w-[400px]" />
        </li>
      ),
    );
  // one set: 232px and 400px cards in turn, plus 48px gaps (four sets = 1456)
  const loop = sets.reduce((w, _, i) => w + (i % 2 ? 400 : 232) + 48, 0);
  return (
    <div className="flex h-[370px] items-center overflow-hidden pt-16 tablet:h-full tablet:items-start">
      <ul className="flex gap-12 max-tablet:items-center" style={{ animation: `ticker-r ${loop / 100}s linear infinite`, ["--loop" as string]: `${loop}px` }}>
        {set("a")}
        {set("b")}
        {set("c")}
      </ul>
    </div>
  );
}

function Hero({ c }: { c: Page }) {
  const y = useSpeed(130);
  return (
    <section className="relative z-[1] h-screen w-full overflow-hidden bg-forest">
      <div className="absolute left-[-240px] top-0 h-screen w-[140%]">
        <motion.div className="size-full" initial={{ opacity: 0.001 }} animate={{ opacity: 0.75 }} transition={{ type: "spring", stiffness: 200, damping: 100, delay: 0.5 }}>
          <HeroStrip sets={c.photoSets} />
        </motion.div>
      </div>
      <motion.div style={{ y, x: "-50%", translateY: "-50%" }} className="absolute left-1/2 top-[48%] flex items-center gap-4 px-2.5">
        <h1 className={`${glacial} whitespace-pre text-[40px] leading-[64px] tablet:text-[64px] tablet:leading-[64px] desktop:text-[80px] desktop:leading-[64px]`}>{c.title}</h1>
        <Appear from={{ scale: 0.5 }} transition={{ stiffness: 400, damping: 30, delay: 0.3 }} className="relative size-[56px] desktop:size-20">
          <LottieIcon src="/lottie/17f5fa5b_JEVEh6E2Dq.json" className="absolute -inset-[33px]" />
        </Appear>
      </motion.div>
    </section>
  );
}

/* ---------------- Our Story ---------------- */
const para = "text-justify font-display text-[16px] font-medium leading-[20px] text-white tablet:text-[19px] tablet:leading-[24px] desktop:text-[20px]";

function Story({ c }: { c: Page }) {
  const y = useSpeed(130);
  return (
    <section className="relative z-[1] h-screen w-full overflow-hidden">
      <picture>
        <source media="(min-width: 810px)" srcSet={pic(c.storyImage)} />
        <img src={pic(c.storyImagePhone)} alt="" className="absolute inset-0 size-full object-cover brightness-50" />
      </picture>
      <motion.h1 style={{ y, x: "-50%" }} className={`${glacial} absolute bottom-[154px] left-1/2 whitespace-pre text-[40px] leading-[40px] tablet:bottom-[185px] tablet:text-[48px] tablet:leading-[64px] desktop:text-[64px]`}>
        {c.storyTitle}
      </motion.h1>
      <motion.p style={{ y, translateY: "-50%" }} className={`${para} absolute left-5 top-[52%] w-[240px] tablet:left-[60px] tablet:w-[500px]`}>
        {c.storyText1}
      </motion.p>
      <motion.p style={{ y }} className={`${para} absolute bottom-[-102px] right-5 w-[240px] tablet:bottom-[-15px] tablet:right-[60px] tablet:w-[500px]`}>
        {c.storyText2}
      </motion.p>
    </section>
  );
}

/* ---------------- Creators ---------------- */
function Founder({ name, role, align }: { name: string; role: string; align: "start" | "end" }) {
  return (
    <div className={`flex flex-col gap-2 ${align === "end" ? "items-end text-right" : "items-start"}`}>
      <h2 className="w-[192px] font-display text-[32px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:w-auto tablet:whitespace-pre tablet:text-[52px]">{name}</h2>
      <h5 className="whitespace-pre font-display text-[16px] font-medium leading-[1.4] text-white tablet:text-[24px]">{role}</h5>
    </div>
  );
}

function Creators({ c }: { c: Page }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.3]);
  const y = useSpeed(125);
  return (
    <section ref={ref} className="relative z-[2] h-[690px] w-full overflow-hidden bg-forest tablet:h-screen">
      <motion.img style={{ scale }} src={pic(c.creatorsPhoto)} alt={c.creatorsPhoto?.alt ?? ""} className="absolute inset-0 hidden size-full object-cover brightness-50 tablet:block" />
      {/* Phone: one photo per founder, stacked */}
      <img src={pic(c.creatorLeft.photoPhone)} alt={c.creatorLeft.name} className="absolute inset-x-0 top-4 h-[337px] w-full object-cover brightness-75 tablet:hidden" />
      <img src={pic(c.creatorRight.photoPhone)} alt={c.creatorRight.name} className="absolute inset-x-0 top-[353px] h-[337px] w-full object-cover brightness-75 tablet:hidden" />
      <div className="absolute left-5 top-[179px] tablet:bottom-[60px] tablet:left-[60px] tablet:top-auto">
        <Founder name={c.creatorLeft.name} role={c.creatorLeft.role} align="start" />
      </div>
      <div className="absolute right-5 top-[516px] tablet:bottom-[60px] tablet:right-[60px] tablet:top-auto">
        <Founder name={c.creatorRight.name} role={c.creatorRight.role} align="end" />
      </div>
      <motion.h1 style={{ y, x: "-50%", translateY: "-50%" }} className="absolute left-1/2 top-[61%] hidden whitespace-pre text-center font-glacial text-[60px] uppercase leading-[64px] tracking-[-2px] text-lime tablet:block">
        {c.creatorsTitle}
      </motion.h1>
      {/* Phone: static, between the two photos */}
      <h1 className="absolute inset-x-0 top-[417px] text-center font-glacial text-[24px] uppercase leading-[26.4px] tracking-[-1px] text-lime tablet:hidden">
        {c.creatorsTitle}
      </h1>
    </section>
  );
}

/* ---------------- Our Team ---------------- */
const CARD_BG = ["bg-forest", "bg-sun", "bg-sun", "bg-forest"];

function Team({ c }: { c: Page }) {
  return (
    <section className="relative z-[3] flex w-full flex-col items-center gap-10 bg-white pb-16 pt-16 tablet:gap-[52px] tablet:pb-20 tablet:pt-[60px]">
      <h1 className="font-glacial text-[48px] uppercase leading-[64px] tracking-[-2px] text-crimson tablet:text-[64px]">{c.teamTitle}</h1>
      <div className="w-full px-5 tablet:px-10 desktop:px-[60px]">
        <div className="mx-auto grid w-full grid-cols-1 justify-items-center gap-8 tablet:grid-cols-3 tablet:gap-12 desktop:max-w-[900px]">
          {c.team.map((m, i) => (
            <Appear
              key={i}
              trigger="inView"
              from={{ y: 150, opacity: 0 }}
              transition={{ stiffness: 400, damping: 60 }}
              className={`relative flex w-full flex-col justify-end overflow-hidden rounded-xl p-4 tablet:p-6 ${CARD_BG[i] ?? ""} ${m.wide ? "h-60 tablet:col-span-3 tablet:h-[500px]" : i === 0 ? "h-[525px] w-[350px] tablet:h-[360px] tablet:w-full" : "h-[503px] tablet:h-[360px]"}`}
            >
              {m.media && !isVideo(m.media) && <img src={pic(m.media)} alt={m.name} className={`absolute inset-0 size-full object-cover ${m.wide ? "brightness-[.7]" : ""}`} />}
              {isVideo(m.media) && (
                <video src={pic(m.media)} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover brightness-[.7]" />
              )}
              <div className="relative z-[2] flex flex-col gap-2 tablet:gap-4">
                <p className={`font-work font-semibold uppercase leading-[1.2] tracking-[-1px] text-lime tablet:text-[32px] tablet:leading-[26px] ${m.wide ? "text-[26px]" : "text-[32px]"}`}>{m.name}</p>
                <p className="font-work text-[16px] capitalize leading-[1.1] tracking-[-1px] text-lime tablet:leading-[1.2]">{m.role}</p>
              </div>
            </Appear>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Who we work with ---------------- */
type Spot = { iw: number; size: number; pos: React.CSSProperties; phone?: [number, number] };
// pos: tablet/desktop placement (absolute); phone: [left, top] of a 116px circle (live phone layout; two are hidden there).
const SPOTS: Spot[] = [
  { iw: 64, size: 195, pos: { top: 32, left: 98 }, phone: [7, 166] },
  { iw: 54, size: 182, pos: { top: 20, left: "calc(39.6667% - 91px)" }, phone: [51, 27] },
  { iw: 54, size: 195, pos: { top: 20, left: "calc(63% - 97.5px)" } },
  { iw: 54, size: 195, pos: { top: 20, right: 48 }, phone: [207, 28] },
  { iw: 62, size: 184, pos: { top: "calc(49.125% - 92px)", left: 60 }, phone: [274, 110] },
  { iw: 54, size: 195, pos: { top: "calc(47.875% - 97.5px)", right: 37 }, phone: [-6, 427] },
  { iw: 54, size: 195, pos: { bottom: 40, left: 90 }, phone: [269, 379] },
  { iw: 71, size: 195, pos: { bottom: 20, left: "calc(39.6667% - 97.5px)" }, phone: [62, 520] },
  { iw: 54, size: 195, pos: { bottom: 20, left: "calc(63.75% - 97.5px)" }, phone: [193, 520] },
  { iw: 54, size: 195, pos: { bottom: 40, right: 70 } },
];

function Circle({ c, item, phone }: { c: Spot; item: Page["industries"][number]; phone: boolean }) {
  const style = phone
    ? { left: c.phone![0], top: c.phone![1] }
    : ({ ...c.pos, ["--s" as string]: `${c.size}px` } as React.CSSProperties);
  return (
    <Appear
      trigger="inView"
      from={{ scale: 0.5, opacity: 0 }}
      transition={{ stiffness: 300, damping: 30 }}
      className={`absolute overflow-hidden rounded-full bg-lime ${phone ? "size-[116px] tablet:hidden" : "hidden size-[var(--s)] tablet:block"}`}
      style={style}
    >
      <div className={`absolute left-1/2 top-[45%] flex w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center ${phone ? "gap-1" : "gap-[11.5px]"}`}>
        <img src={pic(item.icon)} alt="" className={`object-contain ${phone ? "h-6" : "h-[52px]"}`} style={{ width: phone ? c.iw / 2 : c.iw }} />
        <h6 className={`text-center font-glacial uppercase tracking-[-1px] text-forest ${phone ? "w-[90px] text-[14px] leading-[1.1]" : "text-[26px] leading-[1.2] desktop:text-[22px]"}`}>{item.label}</h6>
      </div>
    </Appear>
  );
}

function Industries({ c }: { c: Page }) {
  return (
    <section className="relative z-[3] h-screen w-full overflow-hidden bg-forest">
      <div className="absolute left-1/2 top-[45%] z-[1] flex w-[351px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 text-center tablet:top-1/2 tablet:w-[579px]">
        <p className="font-glacial text-[48px] uppercase leading-[44px] tracking-[-3px] text-lime tablet:text-[64px] tablet:leading-[54px]">{c.industriesTitle}</p>
        <p className="font-display text-[16px] leading-[1.2] text-white tablet:text-[24px] tablet:leading-[24px]">
          {c.industriesText}
        </p>
      </div>
      {c.industries.slice(0, SPOTS.length).flatMap((item, i) => [
        <Circle key={i} c={SPOTS[i]} item={item} phone={false} />,
        SPOTS[i].phone && <Circle key={`p-${i}`} c={SPOTS[i]} item={item} phone />,
      ])}
    </section>
  );
}

/* ---------------- Clients (physics) ---------------- */
function Clients({ c, logos }: { c: Page; logos: ClientLogo[] }) {
  return (
    <section className="relative z-[3] flex h-screen w-full flex-col items-center justify-center overflow-hidden">
      <img src={pic(c.clientsImage)} alt="" className="absolute inset-0 size-full object-cover" />
      <h1 className="pointer-events-none absolute left-1/2 top-1/2 z-[4] w-[90%] -translate-x-1/2 -translate-y-1/2 text-center font-glacial text-[40px] uppercase leading-[44px] tracking-[-2px] text-forest [text-shadow:0_2px_#00000040] tablet:text-[64px] tablet:leading-[64px]">
        {c.clientsTitle}
      </h1>
      <Physics className="z-[1] h-screen w-full">
        {logos.map((l, i) => (
          <div key={i} className="relative flex h-[90px] w-[120px] items-center justify-center overflow-hidden rounded-[200px]" style={{ backgroundColor: l.bg }}>
            <img src={media(l.src)} alt={l.name} draggable={false} className={`pointer-events-none max-w-none ${l.contain ? "object-contain" : "object-fill"}`} style={{ width: l.w, height: l.h }} />
          </div>
        ))}
      </Physics>
    </section>
  );
}

export function WhoAreWe({ c, logos }: { c: Page; logos: ClientLogo[] }) {
  return (
    <main className="flex w-full flex-col items-center bg-forest">
      <Hero c={c} />
      <Story c={c} />
      <Creators c={c} />
      <Team c={c} />
      <Industries c={c} />
      <Clients c={c} logos={logos} />
      <WhatsAppButton />
    </main>
  );
}
