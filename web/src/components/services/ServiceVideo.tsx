"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

/** Phone video: as its panel slides up into place it grows 1 → 1.2 and lifts 100px (as live). */
export function ServiceVideo({ src, className }: { src: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "start 0.4"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);
  return <motion.video ref={ref} style={{ scale, y }} src={src} autoPlay muted loop playsInline className={className} />;
}
