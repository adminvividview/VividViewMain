"use client";
import { useEffect, useRef } from "react";

/** Framer Video component: muted loop that plays while on screen (pauses off screen to save decode). */
export function InViewVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} loop muted playsInline preload="metadata" className={className} />;
}
