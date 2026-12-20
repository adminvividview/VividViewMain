"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LottieIcon } from "./LottieIcon";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "./icons";
import { pic } from "@/lib/media";
import { menuIcon, useSettings } from "./Settings";

// No bounce: the panel and the Follow Us pill glide and stop.
const GLIDE = { type: "spring", bounce: 0, visualDuration: 0.4 } as const;

/**
 * Floating glass menu bar (Framer component "8D0OV"), fixed at the bottom of every page except the homepage.
 * Closed: pill with Follow Us · logo · hamburger. Open: panel grows upward with the five links.
 */
export function FloatingNav() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  // Keyed by route so the menu closes (state resets) on navigation.
  return <Bar key={pathname} />;
}

function Bar() {
  const [open, setOpen] = useState(false);
  const [social, setSocial] = useState(false);
  const showSocial = open || social;
  const s = useSettings();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.div
      className="fixed bottom-10 left-1/2 z-[8]"
      initial={{ opacity: 0.001, x: "-50%", y: 50, scale: 0.5 }}
      animate={{ opacity: 1, x: "-50%", y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 100 } }}
    >
      {/* Plain height animation, not Motion's `layout`: that measures while the bar is still scaling in and
          leaves the row off centre. The 60px row stays at the bottom, the links are uncovered above it. */}
      <nav className="w-[360px] overflow-hidden rounded-[32px] bg-white/20 backdrop-blur-[24px] tablet:w-[560px] tablet:backdrop-blur-[40px]" aria-label="Site menu">
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="links"
              className="flex flex-col justify-end overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1, transition: { height: GLIDE, opacity: { duration: 0.3, delay: 0.1 } } }}
              exit={{ height: 0, opacity: 0, transition: { height: GLIDE, opacity: { duration: 0.15 } } }}
            >
              <ul className="m-0 flex w-full shrink-0 list-none flex-col gap-4 px-5 pb-[14px] pt-4 tablet:min-h-[467px] tablet:gap-8 tablet:pt-5">
              {s.menu.map((l) => (
                <li key={l.link}>
                  <Link href={l.link} className="flex w-full items-center justify-between no-underline">
                    <span className="whitespace-pre font-display text-[32px] font-semibold uppercase leading-[1.2] tracking-[-2px] text-white tablet:text-[38px] desktop:text-5xl">{l.label}</span>
                    <span className="relative size-8 shrink-0 overflow-visible tablet:size-12">
                      <LottieIcon src={menuIcon(l.icon)} className="absolute -inset-5 tablet:-inset-[33px]" />
                    </span>
                  </Link>
                </li>
              ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`px-5 pt-[10px] transition-[padding] duration-300 ${open ? "pb-[10px] tablet:pb-5" : "pb-[10px]"}`}>
        <div className="relative flex h-10 w-full items-center justify-end tablet:justify-between">
          {/* Follow Us ⇄ social icons */}
          {/* Framer "Menu Mv" (phone): no Follow Us pill, logo sits left */}
          <div className="relative hidden h-8 w-[160px] overflow-hidden rounded-[20px] bg-white tablet:block tablet:h-10">
            {/* One strip, two rows: both move together, so they can never overlap. */}
            <motion.div className="h-full" initial={false} animate={{ y: showSocial ? "-100%" : "0%" }} transition={GLIDE}>
              <button type="button" onClick={() => setSocial(true)} inert={showSocial}
                className="flex size-full cursor-pointer items-center justify-center border-0 bg-transparent p-0 font-sans text-sm font-bold tracking-[-0.75px] text-forest">
                {s.followLabel}
              </button>
              <div className="flex size-full items-center justify-between px-6" inert={!showSocial}>
                <a href={s.instagram} target="_blank" rel="noopener" aria-label="Instagram" className="text-forest"><InstagramIcon className="size-[21px]" /></a>
                <a href={s.facebook} target="_blank" rel="noopener" aria-label="Facebook" className="text-forest"><FacebookIcon className="size-6 [--color-lime:#fff]" /></a>
                <a href={s.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className="text-forest"><LinkedInIcon className="size-6 [--color-lime:#fff]" /></a>
              </div>
            </motion.div>
          </div>

          <Link href="/" aria-label="Home" className="absolute left-[14%] top-1/2 h-8 w-[60px] -translate-x-1/2 -translate-y-1/2 tablet:left-1/2 tablet:h-12 tablet:w-[90px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pic(s.logo)} alt="Vivid View" className="size-full object-contain" />
          </Link>

          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
            className="relative h-[26px] w-[35px] cursor-pointer rounded-md border-0 bg-transparent p-0 outline-offset-4 outline-lime focus:outline-none focus-visible:outline-2 tablet:h-[30px] tablet:w-10">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="absolute left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-white"
                style={{ top: `calc(50% - 2px + ${(i - 1) * 9}px)` }}
                animate={open ? { rotate: i === 1 ? 0 : i === 0 ? 45 : -45, y: (1 - i) * 9, opacity: i === 1 ? 0 : 1, width: 24 } : { rotate: 0, y: 0, opacity: 1, width: 32 }}
                transition={{ type: "spring", stiffness: 400, damping: 40 }} />
            ))}
          </button>
        </div>
        </div>
      </nav>
    </motion.div>
  );
}
