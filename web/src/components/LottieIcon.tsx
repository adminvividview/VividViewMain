"use client";
import dynamic from "next/dynamic";

const Lottie = dynamic(() => import("lottie-react").then((m) => m.Lottie), { ssr: false });

/** Looping Lottie loaded from /public/lottie (archived from lottie.host). */
export function LottieIcon({ src, className }: { src: string; className?: string }) {
  return (
    <div className={className}>
      <Lottie src={src} autoplay loop className="size-full" />
    </div>
  );
}
