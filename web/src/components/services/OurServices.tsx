import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { lines, type Content } from "@/content/site-content";
import { pic } from "@/lib/media";
import { ServiceVideo } from "./ServiceVideo";

type Page = Content["services"];
/** section bg, accent (number/title/list heading/bullets), description colour */
const COLOURS: Record<string, { bg: string; accent: string; text: string }> = {
  "ink-lime": { bg: "bg-ink", accent: "text-lime", text: "text-white" },
  "crimson-sun": { bg: "bg-crimson", accent: "text-sun", text: "text-white" },
  "sun-crimson": { bg: "bg-sun", accent: "text-crimson", text: "text-forest" },
  "lime-forest": { bg: "bg-lime", accent: "text-forest", text: "text-forest" },
  "forest-lime": { bg: "bg-forest", accent: "text-lime", text: "text-white" },
  "crimson-lime": { bg: "bg-crimson", accent: "text-lime", text: "text-white" },
};

function Hero({ c }: { c: Page }) {
  return (
    <section className="relative z-[1] flex h-screen w-full flex-col items-start gap-8 overflow-hidden bg-forest pb-[120px]">
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center">
        <Appear from={{ scale: 0.1 }} transition={{ stiffness: 300, damping: 100 }} className="relative min-h-0 w-full flex-1 overflow-hidden">
          <picture>
            <source media="(min-width: 810px)" srcSet={pic(c.image)} />
            <img src={pic(c.imagePhone)} alt="" className="absolute inset-0 size-full object-cover" />
          </picture>
        </Appear>
      </div>
      <div className="relative flex w-full flex-col items-center gap-10 tablet:items-start tablet:px-[60px] tablet:pl-10 desktop:flex-row desktop:items-end desktop:justify-between desktop:p-0">
        <div className="relative flex w-full items-center justify-center desktop:flex-1 desktop:self-stretch">
          <div className="flex items-center gap-4 desktop:absolute desktop:inset-x-0 desktop:top-1/2 desktop:-translate-y-1/2 desktop:pl-[60px]">
            <h1 className="whitespace-pre font-glacial text-[48px] uppercase leading-[48px] tracking-[-2px] text-lime tablet:text-[64px] tablet:leading-[64px]">
              <TextReveal text={c.title} y={100} trigger="mount" />
            </h1>
            <Appear from={{ scale: 0.5 }} transition={{ stiffness: 300, damping: 100, delay: 0.05 }} className="relative size-12 tablet:size-16">
              <Appear from={{ scale: 0.5, y: 50 }} transition={{ stiffness: 300, damping: 100, delay: 0.5 }} className="relative size-full">
                <LottieIcon src="/lottie/800cd763_8XEosrh9ft.json" className="absolute -inset-[34px]" />
              </Appear>
            </Appear>
          </div>
        </div>
        <Appear
          from={{ scale: 0.5, y: 100 }}
          transition={{ stiffness: 300, damping: 100, delay: 0.4 }}
          className="absolute bottom-0 left-1/2 z-[1] hidden h-[45px] w-16 -translate-x-1/2 desktop:block"
        >
          <LottieIcon src="/lottie/f8fd3edd_MSLOfWYGLX.json" className="size-full" />
        </Appear>
        <div className="flex w-full flex-col items-end px-5 tablet:px-0 desktop:flex-1 desktop:pr-[60px]">
          <p className="w-full font-display text-[28px] font-bold uppercase leading-[1.2] tracking-[-2px] text-white tablet:text-[40px] tablet:leading-[48px] desktop:w-3/4">
            <TextReveal text={c.intro} trigger="mount" />
          </p>
        </div>
      </div>
    </section>
  );
}

function ServicePanel({ s, i, listTitle }: { s: Page["services"][number]; i: number; listTitle: string }) {
  const t = COLOURS[s.colours] ?? COLOURS["ink-lime"];
  return (
    <section className={`sticky top-0 flex h-screen w-full flex-col items-center gap-6 overflow-hidden pt-4 tablet:gap-10 tablet:pt-10 desktop:block desktop:p-0 ${t.bg}`} style={{ zIndex: i + 3 }}>
      {/* number + title */}
      <div className="flex w-full items-end justify-center gap-4 p-2 desktop:absolute desktop:left-1/2 desktop:top-[60px] desktop:w-max desktop:-translate-x-1/2">
        <p className={`font-[Inter] text-[24px] font-bold leading-10 tracking-[-0.75px] tablet:text-[32px] ${t.accent}`}>{String(i + 1).padStart(2, "0")}</p>
        <h1 className={`text-center font-display text-[32px] font-bold uppercase leading-none tracking-[-1px] tablet:text-[48px] ${t.accent}`}>{s.title}</h1>
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-6 px-5 tablet:px-[60px] desktop:absolute desktop:inset-0 desktop:flex-row desktop:items-end desktop:justify-between desktop:gap-0">
        <Appear trigger="inView" from={{ x: -150, opacity: 0 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col items-center gap-4 desktop:h-[554px] desktop:w-[400px] desktop:items-start">
          <h2 className={`font-display text-[24px] font-semibold capitalize leading-none tracking-[-1px] tablet:text-[32px] ${t.accent}`}>{listTitle}</h2>
          <ul className="flex flex-wrap justify-center gap-6 desktop:justify-start">
            {lines(s.points).map((b) => (
              <li key={b} className={`w-[150px] font-display text-[16px] font-semibold leading-none tracking-[-0.5px] tablet:w-[185px] desktop:text-[22px] ${t.accent}`}>
                • {b}
              </li>
            ))}
          </ul>
        </Appear>

        <ServiceVideo
          src={pic(s.video) ?? ""}
          className="order-last h-[60vh] w-[260px] rounded-t-[32px] object-cover tablet:w-[300px] desktop:order-none desktop:w-[20%]"
        />

        <Appear trigger="inView" from={{ x: 150, opacity: 0 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col items-center desktop:h-[554px] desktop:w-[400px] desktop:items-start">
          <p className={`text-balance text-center font-display text-[18px] font-medium leading-[1.1] tracking-[-1px] tablet:text-[22px] desktop:text-left desktop:text-[26px] desktop:leading-[26px] ${t.text}`}>{s.text}</p>
        </Appear>
      </div>
    </section>
  );
}

export function OurServices({ c }: { c: Page }) {
  return (
    <main className="flex w-full flex-col bg-white">
      <Hero c={c} />
      {c.services.map((s, i) => (
        <ServicePanel key={i} s={s} i={i} listTitle={c.listTitle} />
      ))}
      <WhatsAppButton />
    </main>
  );
}
