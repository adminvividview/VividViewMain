"use client";
import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { InstagramIcon } from "@/components/icons";
import { useSettings } from "@/components/Settings";
import { DEMO_POSTS, type DemoPost } from "@/content/instagram";

const turns = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);

/** Artwork around 0,0 with a radius of about 100, echoing the site's menu icons. */
function Shape({ shape, art, bg }: Pick<DemoPost, "shape" | "art" | "bg">) {
  switch (shape) {
    case "clover":
      return <g fill={art}>{turns(4).map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0V-70A35 35 0 0 1 35 -105H70A35 35 0 0 1 105 -70V-35A35 35 0 0 1 70 0Z" />)}<path d="M-1 -70H1V70H-1ZM-70 -1H70V1H-70Z" /></g>;
    case "burst":
      return <g stroke={art} strokeWidth="9" strokeLinecap="round">{turns(20).map((a) => <line key={a} transform={`rotate(${a})`} y1="-30" y2="-104" />)}</g>;
    case "gear":
      return (
        <g fill={art}>
          {turns(8).map((a) => <rect key={a} transform={`rotate(${a})`} x="-19" y="-106" width="38" height="50" rx="8" />)}
          <circle r="78" /><circle r="38" fill={bg} />
        </g>
      );
    case "flower":
      return <g fill={art}>{turns(6).map((a) => <circle key={a} transform={`rotate(${a})`} cy="-66" r="37" />)}<circle r="50" /><circle r="26" fill={bg} /></g>;
    case "play":
      return <g><circle r="102" fill={art} /><path d="M-28 -46 50 0-28 46Z" fill={bg} stroke={bg} strokeWidth="12" strokeLinejoin="round" /></g>;
    case "eye":
      return <g><path d="M-112 0Q0 -128 112 0Q0 128 -112 0Z" fill={art} /><circle r="44" fill={bg} /><circle r="20" fill={art} /></g>;
  }
}

/** Reel / carousel mark in the tile's corner, as on Instagram. */
function Kind({ kind, color }: { kind: DemoPost["kind"]; color: string }) {
  if (kind === "photo") return null;
  return kind === "reel" ? (
    <path transform="translate(262 20)" d="M2 1 18 10 2 19Z" fill={color} stroke={color} strokeWidth="3" strokeLinejoin="round" />
  ) : (
    <g transform="translate(260 18)"><path d="M6 1H19A3 3 0 0 1 22 4V17" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" /><rect y="5" width="17" height="17" rx="3" fill={color} /></g>
  );
}

/** Homepage Instagram block, just above the footer. Shows demo posts (src/content/instagram.ts). */
export function InstagramFeed() {
  const s = useSettings();
  const handle = "@" + (s.instagram.split("?")[0].replace(/\/+$/, "").split("/").pop() ?? "");
  return (
    <section aria-labelledby="instagram-title" className="relative z-[1] w-full bg-forest px-5 pb-16 pt-6 tablet:px-[60px] tablet:pb-20 tablet:pt-16">
      <div className="mb-8 flex flex-col items-start gap-6 tablet:mb-10 tablet:flex-row tablet:items-end tablet:justify-between">
        <div>
          <h2 id="instagram-title" className="m-0 font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px] tablet:tracking-[-3px]">
            <TextReveal text="Vivid on Instagram" />
          </h2>
          <a href={s.instagram} target="_blank" rel="noopener" className="mt-3 inline-block font-work text-lg font-medium tracking-[-0.5px] text-white no-underline hover:underline">{handle}</a>
        </div>
        <a href={s.instagram} target="_blank" rel="noopener"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-sun px-6 font-display text-base font-semibold text-forest no-underline transition-transform hover:scale-[1.03]">
          <InstagramIcon className="size-5" />{s.followLabel}
        </a>
      </div>

      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 tablet:grid-cols-3 tablet:gap-4 desktop:grid-cols-6">
        {DEMO_POSTS.map((p, i) => (
          <li key={p.id}>
            <Appear trigger="inView" from={{ y: 60 }} transition={{ stiffness: 400, damping: 100, delay: i * 0.06 }}>
              <a href={s.instagram} target="_blank" rel="noopener" aria-label={`${p.lines.join(" ")}: open ${handle} on Instagram`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-sun">
                <svg viewBox="0 0 300 400" aria-hidden className="block size-full" style={{ background: p.bg }}>
                  <g transform="translate(150 165)">
                    <g className="transition-transform duration-700 ease-[cubic-bezier(0.34,1.8,0.5,1)] motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110">
                      <Shape shape={p.shape} art={p.art} bg={p.bg} />
                    </g>
                  </g>
                  <Kind kind={p.kind} color={p.text} />
                  <text className="font-glacial uppercase" fontSize="42" letterSpacing="-1.5" fill={p.text}>
                    {p.lines.map((l, n) => <tspan key={l} x="22" y={374 - (p.lines.length - 1 - n) * 40}>{l}</tspan>)}
                  </text>
                </svg>
              </a>
            </Appear>
          </li>
        ))}
      </ul>
    </section>
  );
}
