"use client";
import { motion, type HTMLMotionProps } from "motion/react";
import { spring, type FramerSpring } from "./spring";

type From = { x?: number; y?: number; scale?: number; opacity?: number };

type Props = HTMLMotionProps<"div"> & {
  from?: From;
  transition?: FramerSpring;
  /** "mount" = Framer appear on load; "inView" = when scrolled into view (once). */
  trigger?: "mount" | "inView";
  as?: "div" | "a";
  href?: string;
  target?: string;
  rel?: string;
};

/** Reproduces Framer's appear effect: initial state → identity with a spring. */
export function Appear({ from = {}, transition = { stiffness: 400, damping: 100 }, trigger = "mount", as = "div", ...rest }: Props) {
  const initial = { opacity: from.opacity ?? 0.001, x: from.x ?? 0, y: from.y ?? 0, scale: from.scale ?? 1 };
  const target = { opacity: 1, x: 0, y: 0, scale: 1, transition: spring(transition) };
  const C = as === "a" ? motion.a : motion.div;
  return trigger === "mount" ? (
    <C initial={initial} animate={target} {...(rest as object)} />
  ) : (
    <C initial={initial} whileInView={target} viewport={{ once: true, amount: 0 }} {...(rest as object)} />
  );
}
