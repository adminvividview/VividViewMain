"use client";
import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Counts from `from` to `to` once visible (Framer counter on the Our Work page). */
export function CountUp({ from = 0, to, duration = 2, className }: { from?: number; to: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (!inView) return;
    const c = animate(from, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => c.stop();
  }, [inView, from, to, duration]);
  return <span ref={ref} className={className}>{value}</span>;
}
