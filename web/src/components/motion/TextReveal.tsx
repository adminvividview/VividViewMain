"use client";
import { Fragment } from "react";
import { motion } from "motion/react";
import { spring, type FramerSpring } from "./spring";

type Props = {
  text: string;
  /** Framer text effect tokenization */
  by?: "word" | "char";
  /** Offset each token starts from (Framer effect y) */
  y?: number;
  startDelay?: number;
  /** Delay between tokens */
  stagger?: number;
  transition?: FramerSpring;
  trigger?: "mount" | "inView";
};

/** Framer "appear" text effect: tokens rise from `y` and fade in, staggered. */
export function TextReveal({ text, by = "word", y = 10, startDelay = 0, stagger = 0.065, transition = { stiffness: 400, damping: 100 }, trigger = "inView" }: Props) {
  const words = text.split(" ");
  let i = 0;
  const token = (t: string, key: string) => {
    const delay = startDelay + i++ * stagger;
    const target = { opacity: 1, y: 0, transition: spring({ ...transition, delay: (transition.delay ?? 0) + delay }) };
    return (
      <motion.span
        key={key}
        style={{ display: "inline-block" }}
        initial={{ opacity: 0.001, y }}
        {...(trigger === "mount" ? { animate: target } : { whileInView: target, viewport: { once: true, amount: 0 } })}
      >
        {t}
      </motion.span>
    );
  };
  return (
    <>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span style={{ whiteSpace: "nowrap" }}>
            {by === "word" ? token(w, "w") : [...w].map((c, ci) => token(c, String(ci)))}
          </span>
          {/* Space outside the nowrap span so lines can break between words. */}
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
