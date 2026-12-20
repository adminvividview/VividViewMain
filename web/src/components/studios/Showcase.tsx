"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { lines, type Content } from "@/content/site-content";
import { pic } from "@/lib/media";

type Props = { c: Content["studios"]["showcase"] };
const cols = (p: Props["c"]["phases"][number]) => [lines(p.list1), lines(p.list2)];

const spring = { type: "spring", stiffness: 200, damping: 30 } as const;

/**
 * "Everything we do is in-house": a sticky stage. As you scroll, the card rises in,
 * each production phase expands in turn, then the panels leave and "Results" comes up.
 * Thresholds follow the live page's hero-scroll-1…4 trigger sections.
 */
export function Showcase({ c }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setStep(p < 0.25 ? -1 : p < 0.47 ? 0 : p < 0.63 ? 1 : p < 0.78 ? 2 : 3);
  });

  const panelsY = step === -1 ? "110vh" : step === 3 ? "-110vh" : "0vh";
  const active = Math.max(0, Math.min(step, 2));

  return (
    <section ref={ref} className="relative hidden h-[2830px] w-full tablet:block">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <img src={pic(c.background)} alt="" className="absolute inset-0 size-full object-cover brightness-50" />
        <div className="relative flex flex-col items-center gap-4 px-5 pt-10 text-center">
          <h2 className="font-glacial text-[36px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">{c.title}</h2>
          <p className="max-w-[616px] font-display text-[18px] font-semibold leading-[26px] tracking-[-1px] text-white tablet:text-[24px]">
            {c.text}
          </p>
        </div>

        <div className="absolute inset-x-5 top-[204px] h-[350px] tablet:inset-x-[60px]">
          <motion.div className="absolute inset-0 flex gap-6" initial={false} animate={{ y: panelsY }} transition={spring}>
            {c.phases.map((p, i) => {
              const on = i === active;
              return (
                <motion.div
                  key={i}
                  initial={false}
                  animate={{ flexGrow: on ? 2.6 : 1 }}
                  transition={spring}
                  className="relative min-w-0 basis-0 overflow-hidden rounded-3xl"
                >
                  <img src={pic(p.image)} alt="" className="absolute inset-0 size-full object-cover" />
                  <motion.div initial={false} animate={{ opacity: on ? 1 : 0 }} className="absolute inset-0 bg-black/55" />
                  {on ? (
                    <motion.div key="open" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="relative flex h-full flex-col gap-6 p-10">
                      <h3 className="font-glacial text-[32px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[48px]">{p.title}</h3>
                      <div className="hidden gap-10 tablet:flex">
                        {cols(p).map((col, k) => (
                          <ul key={k} className="flex-1">
                            {col.map((t) => (
                              <li key={t} className="font-[Inter] text-[20px] font-medium leading-[1.25] tracking-[-1px] text-lime desktop:text-[32px]">{t}</li>
                            ))}
                          </ul>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <h3 className="absolute inset-x-10 bottom-10 break-all font-glacial text-[24px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[48px]">
                      {p.title}
                    </h3>
                  )}
                </motion.div>
              );
            })}
          </motion.div>

          <motion.div className="absolute inset-0 overflow-hidden rounded-2xl" initial={false} animate={{ y: step === 3 ? "0vh" : "110vh" }} transition={spring}>
            <img src={pic(c.resultsImage)} alt="" className="absolute inset-0 size-full object-cover" />
            <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-glacial text-[48px] uppercase leading-none tracking-[-1px] text-lime">{c.resultsTitle}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * Phone version (Framer phone breakpoint): the heading sticks at the top and the four
 * cards (three phases, then Results) stick a little lower, each stacking over the last.
 */
export function PhoneShowcase({ c }: Props) {
  const cards = [...c.phases, { ...c.phases[c.phases.length - 1], title: c.resultsTitle, image: c.resultsImage }];
  return (
    <section className="relative w-full px-5 pb-[200px] pt-10 tablet:hidden">
      <img src={pic(c.background)} alt="" className="absolute inset-0 size-full object-cover brightness-50" />
      <div className="sticky top-10 flex h-32 flex-col items-center gap-4 text-center">
        <h2 className="font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime">{c.title}</h2>
        <p className="font-display text-[14px] font-semibold leading-4 tracking-[-0.5px] text-white">
          {c.text}
        </p>
      </div>
      <div className="relative mt-10 flex flex-col gap-10">
        {cards.map((card, i) => (
          <div
            key={i}
            className="sticky flex h-[405px] flex-col justify-end gap-10 overflow-hidden rounded-3xl px-8 pb-8"
            style={{ top: 180 + Math.min(i, 2) * 10 }}
          >
            <img src={pic(card.image)} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-black/55" />
            <h3 className="relative font-glacial text-[32px] font-bold uppercase leading-none tracking-[-1px] text-lime">{card.title}</h3>
            <div className="relative flex gap-10">
              {cols(card).map((col, k) => (
                <ul key={k} className="flex-1">
                  {col.map((t) => (
                    <li key={t} className="font-[Inter] text-[16px] font-medium leading-5 tracking-[-0.5px] text-lime">{t}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
