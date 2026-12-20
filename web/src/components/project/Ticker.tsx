import { media } from "@/lib/media";
import type { CmsImage } from "@/content/projects";

/** Framer Ticker: endless left scroll at 100px/s, 24px gap, edges faded by a 12.5% mask. */
const SPEED = 100;
const ITEM = 300;
const GAP = 24;

export function Ticker({ images, reverse = false }: { images: CmsImage[]; reverse?: boolean }) {
  const loop = images.length * (ITEM + GAP);
  const mask = "linear-gradient(to right, transparent 0%, #000 12.5%, #000 87.5%, transparent 100%)";
  return (
    <section className="flex size-full items-center overflow-hidden p-[10px]" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <ul
        className="m-0 flex list-none items-center gap-6 p-0 will-change-transform motion-safe:animate-[ticker_var(--d)_linear_infinite]"
        style={{ ["--d" as string]: `${loop / SPEED}s`, ["--loop" as string]: `-${loop}px`, animationDirection: reverse ? "reverse" : undefined }}
      >
        {[...images, ...images].map((img, i) => (
          <li key={i} aria-hidden={i >= images.length} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media(img.src)} alt={img.alt ?? ""} loading="lazy" className="block size-[300px] object-cover object-center" />
          </li>
        ))}
      </ul>
    </section>
  );
}
