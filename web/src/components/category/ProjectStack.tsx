"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowBackIcon } from "@/components/icons";
import { TextReveal } from "@/components/motion/TextReveal";
import { spring } from "@/components/motion/spring";
import { media } from "@/lib/media";
import type { Project, Tab } from "@/content/projects";

/** Framer's diagonal-stripe placeholder behind each card image (64px tile). */
const STRIPES =
  "url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22126%22 height=%22126%22><path d=%22M126 0v21.584L21.584 126H0v-17.585L108.415 0H126Zm0 108.414V126h-17.586L126 108.414Zm0-84v39.171L63.585 126H24.414L126 24.414Zm0 42v39.17L105.584 126h-39.17L126 66.414ZM105.586 0 0 105.586V66.415L66.415 0h39.171Zm-42 0L0 63.586V24.415L24.415 0h39.171Zm-42 0L0 21.586V0h21.586Z%22 fill=%22rgb(136, 136, 136, 0.2)%22 fill-rule=%22evenodd%22/></svg>')";

const CARD_IN = spring({ stiffness: 300, damping: 100, delay: 0.25 });

type Props = {
  projects: Project[];
  tabs: Tab[];
  tabletTabs?: Tab[];
  phoneTabs?: Tab[];
};

/**
 * The project grid of a category page: sticky filter pills, then full-width cards that
 * stick and stack on top of each other while scrolling (Framer component "9ZlON").
 * No tab is highlighted until one is picked, as on the live site.
 */
export function ProjectStack({ projects, tabs, tabletTabs, phoneTabs }: Props) {
  const [active, setActive] = useState<Tab | null>(null);
  const shown = active?.filter ? projects.filter((p) => p.filter === active.filter) : projects;

  const pill = (tab: Tab, i: number) => {
    const on = active?.label === tab.label;
    return (
      <button
        key={`${tab.label}-${i}`}
        type="button"
        aria-pressed={on}
        onClick={() => setActive(tab)}
        className={`flex h-8 w-[168px] max-tablet:w-full shrink-0 cursor-pointer select-none items-center justify-center rounded-3xl border-0 font-sans text-sm font-semibold tracking-[-0.5px] ${
          on ? "bg-forest text-lime" : "bg-lime text-forest"
        }`}
      >
        {tab.label}
      </button>
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-20 px-5 pb-10 tablet:px-[60px] tablet:pb-20">
      {/* Filter pills: one row per breakpoint, because Framer orders them differently */}
      <div data-name="Tab Wrap" className="sticky top-[90px] z-[1] hidden h-[88px] w-full flex-wrap items-center justify-center gap-6 overflow-clip desktop:flex">
        {tabs.map(pill)}
      </div>
      <div data-name="Tab Wrap" className="sticky top-[120px] z-[1] hidden w-[690px] max-w-full flex-wrap items-center justify-center gap-6 overflow-clip tablet:flex desktop:hidden">
        {(tabletTabs ?? tabs).map(pill)}
      </div>
      <div data-name="Tab Wrap" className="sticky top-[120px] z-[1] grid w-[359px] max-w-full grid-flow-col grid-cols-2 grid-rows-3 gap-4 overflow-clip tablet:hidden">
        {(phoneTabs ?? tabs).map(pill)}
      </div>

      {shown.map((p, i) => {
        const cover = (p.heroImage ?? p.mobileImage)?.src ?? "";
        return (
        <motion.a
          // Re-key on filter change so the cards re-run their appear effect, like Framer's variant swap.
          key={`${active?.label ?? "all"}-${p.slug}`}
          href={`/${p.section}/${p.slug}`}
          target="_blank"
          data-index={i}
          initial={{ opacity: 0.001, y: 200, scale: 0.5 }}
          whileInView={{ opacity: 1, y: 0, scale: 1, transition: CARD_IN }}
          viewport={{ once: true, amount: 0 }}
          className="sticky top-[260px] z-[2] flex w-full pt-0 no-underline tablet:top-[200px] tablet:z-[1] desktop:pt-[30px] desktop:top-[140px]"
        >
          <div
            className="sticky top-0 flex h-[300px] w-full flex-col items-center justify-end gap-[10px] rounded-[32px] px-10 pb-10 tablet:h-[600px]"
            style={{ backgroundImage: STRIPES, backgroundSize: "64px auto" }}
          >
            <div className="absolute inset-0 z-0 overflow-hidden rounded-[32px] brightness-75">
              <picture>
                {/* Phone cards show the project logo artwork (verified against live) */}
                {p.logo ? <source media="(max-width: 809.98px)" srcSet={media(p.logo.src)} /> : null}
                <img
                  src={media(cover)}
                  alt={p.heroImage?.alt ?? ""}
                  width={p.heroImage?.width}
                  height={p.heroImage?.height}
                  loading={i < 2 ? "eager" : "lazy"}
                  className="block size-full object-cover object-center"
                />
              </picture>
            </div>
            <div className="relative z-[2] flex w-full items-center gap-[10px] overflow-hidden">
              <h3 className="m-0 flex-1 font-display text-[32px] font-semibold uppercase leading-[1.2] tracking-[-1px] text-white tablet:text-[38px] tablet:tracking-[-2px] desktop:text-5xl">
                <TextReveal text={p.title} y={10} />
              </h3>
              <motion.div
                initial={{ opacity: 0.001, y: 50, scale: 0.5, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 135, transition: CARD_IN }}
                viewport={{ once: true, amount: 0 }}
                className="size-16 shrink-0"
              >
                <ArrowBackIcon className="size-full text-sun" />
              </motion.div>
            </div>
          </div>
        </motion.a>
        );
      })}
    </div>
  );
}
