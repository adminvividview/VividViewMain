"use client";
import Link from "next/link";
import { Appear } from "./motion/Appear";
import { TextReveal } from "./motion/TextReveal";
import { LottieIcon } from "./LottieIcon";
import { menuIcon, useSettings } from "./Settings";

const useMenu = () => useSettings().menu.filter((m) => !m.barOnly);

/** Hero menu: appears on load, staggered (delays 3 / 3.5 / 4 / 4.75 s from Framer). */
export function HeroNav() {
  const delays = [3, 3.5, 4, 4.75];
  const menu = useMenu();
  return (
    <nav className="relative z-[4] flex w-full flex-col items-center justify-center gap-0 max-tablet:flex-1 max-tablet:gap-[inherit] tablet:flex-row tablet:flex-wrap tablet:items-start tablet:justify-between">
      {menu.map((n, i) => (
        <Appear key={n.link} from={{ y: 50, scale: 0.5 }} transition={{ stiffness: 400, damping: 100, delay: delays[i] ?? 4.75 }} className="flex">
          <Link href={n.link} className="group flex items-center gap-4 px-[10px] no-underline">
            <h4 className="m-0 whitespace-pre font-glacial text-[32px] font-normal uppercase leading-[40px] tracking-[-2px] text-white desktop:text-[26px]">
              {n.label}
            </h4>
            <span className="relative size-8 shrink-0 overflow-hidden rounded-[1px]">
              <LottieIcon src={menuIcon(n.icon)} className="absolute -left-5 -top-5 size-[72px]" />
            </span>
          </Link>
        </Appear>
      ))}
    </nav>
  );
}

/** Footer menu: scales in when scrolled into view (Framer delay 0.75), grows to 1.1 on hover. */
export function FooterNav() {
  const menu = useMenu();
  return (
    <nav className="relative z-[1] flex w-full flex-col items-center justify-center gap-6 tablet:gap-4 desktop:flex-row desktop:justify-between desktop:gap-0">
      {menu.map((n) => (
        <Appear key={n.link} trigger="inView" from={{ y: 50, scale: 0.5 }} transition={{ stiffness: 400, damping: 100, delay: 0.75 }}
          whileHover={{ scale: 1.1, transition: { type: "spring", stiffness: 400, damping: 30 } }}>
          <Link href={n.link} className="flex items-center gap-4 px-[10px] no-underline">
            <h4 className="m-0 whitespace-pre font-glacial text-2xl font-normal uppercase leading-4 tracking-[-1px] text-white tablet:text-base tablet:leading-10 desktop:text-2xl desktop:leading-[1.2]">
              <TextReveal text={n.label} startDelay={0.75} />
            </h4>
            <span className="relative size-6 shrink-0 overflow-hidden rounded-[1px]">
              <LottieIcon src={menuIcon(n.icon)} className="absolute -left-5 -top-5 size-16" />
            </span>
          </Link>
        </Appear>
      ))}
    </nav>
  );
}
