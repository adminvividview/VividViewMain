"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { LottieIcon } from "./LottieIcon";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "./icons";
import { media } from "@/lib/media";
import { site } from "@/content/site";

const LOGO = "https://framerusercontent.com/images/2gAAyVbI2Y7gBWNO6ztH91fY2w.png";
const LINKS = [
  { label: "our work", href: "/our-work", lottie: "/lottie/a82155c3_jbmPwNMncv.json" },
  { label: "who are we ?", href: "/who-are-we", lottie: "/lottie/17f5fa5b_JEVEh6E2Dq.json" },
  { label: "our services", href: "/our-services", lottie: "/lottie/800cd763_8XEosrh9ft.json" },
  { label: "Blogs", href: "/blogs", lottie: "/lottie/85a07f72_BsUlO0pVuA.json" },
  { label: "let's talk", href: "/lets-talk", lottie: "/lottie/07ac3d6e_218xaUlCeR.json" },
];
// Framer: panel resize spring (stiffness 400, damping 100, mass 4); links appear with delay .25
const PANEL = { type: "spring", stiffness: 400, damping: 100, mass: 4 } as const;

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

  return (
    <motion.div
      className="fixed bottom-10 left-1/2 z-[8]"
      initial={{ opacity: 0.001, x: "-50%", y: 50, scale: 0.5 }}
      animate={{ opacity: 1, x: "-50%", y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 100 } }}
    >
      <motion.nav
        layout
        transition={PANEL}
        style={{ borderRadius: open ? 32 : undefined }}
        className={`flex w-[360px] flex-col justify-end overflow-hidden rounded-[32px] bg-white/20 backdrop-blur-[24px] tablet:w-[560px] tablet:rounded-[100px] tablet:backdrop-blur-[40px] ${
          open ? "gap-6 px-5 pb-[10px] pt-4 tablet:h-[537px] tablet:justify-between tablet:gap-0 tablet:p-5" : "h-[60px] justify-center px-5"
        }`}
        aria-label="Site menu"
      >
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              key="links"
              className="relative z-[1] m-0 flex w-full list-none flex-col gap-4 p-0 tablet:gap-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 600, damping: 100, mass: 2, delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex w-full items-center justify-between no-underline">
                    <span className="whitespace-pre font-display text-[32px] font-semibold uppercase leading-[1.2] tracking-[-2px] text-white tablet:text-[38px] desktop:text-5xl">{l.label}</span>
                    <span className="relative size-8 shrink-0 overflow-visible tablet:size-12">
                      <LottieIcon src={l.lottie} className="absolute -inset-5 tablet:-inset-[33px]" />
                    </span>
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <motion.div layout="position" transition={PANEL} className="relative flex h-10 w-full shrink-0 items-center justify-end tablet:justify-between">
          {/* Follow Us ⇄ social icons */}
          {/* Framer "Menu Mv" (phone): no Follow Us pill, logo sits left */}
          <div className="relative hidden h-8 w-[160px] overflow-hidden rounded-[20px] bg-white tablet:block tablet:h-10">
            <AnimatePresence initial={false} mode="popLayout">
              {showSocial ? (
                <motion.span key="icons" className="absolute inset-0 flex items-center justify-between px-6"
                  initial={{ y: 35 }} animate={{ y: 0 }} exit={{ y: 35 }} transition={{ type: "spring", stiffness: 300, damping: 100 }}>
                  <a href={site.social[0].href} target="_blank" rel="noopener" aria-label="Instagram" className="text-forest"><InstagramIcon className="size-[21px]" /></a>
                  <a href={site.social[1].href} target="_blank" rel="noopener" aria-label="Facebook" className="text-forest"><FacebookIcon className="size-6 [--color-lime:#fff]" /></a>
                  <a href={site.social[2].href} target="_blank" rel="noopener" aria-label="LinkedIn" className="text-forest"><LinkedInIcon className="size-6 [--color-lime:#fff]" /></a>
                </motion.span>
              ) : (
                <motion.button key="label" type="button" onClick={() => setSocial(true)}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center border-0 bg-transparent font-sans text-sm font-bold tracking-[-0.75px] text-forest"
                  initial={{ y: -38 }} animate={{ y: 0 }} exit={{ y: -38 }} transition={{ type: "spring", stiffness: 300, damping: 100 }}>
                  Follow Us
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <Link href="/" aria-label="Home" className="absolute left-[14%] top-1/2 h-8 w-[60px] -translate-x-1/2 -translate-y-1/2 tablet:left-1/2 tablet:h-12 tablet:w-[90px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media(LOGO)} alt="Vivid View" className="size-full object-contain" />
          </Link>

          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
            className="relative h-[26px] w-[35px] cursor-pointer border-0 bg-transparent p-0 tablet:h-[30px] tablet:w-10">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="absolute left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-white"
                style={{ top: `calc(50% - 2px + ${(i - 1) * 9}px)` }}
                animate={open ? { rotate: i === 1 ? 0 : i === 0 ? 45 : -45, y: (1 - i) * 9, opacity: i === 1 ? 0 : 1, width: 24 } : { rotate: 0, y: 0, opacity: 1, width: 32 }}
                transition={{ type: "spring", stiffness: 400, damping: 40 }} />
            ))}
          </button>
        </motion.div>
      </motion.nav>
    </motion.div>
  );
}
