import { Appear } from "@/components/motion/Appear";
import { HeroNav } from "@/components/NavLinks";
import type { Content } from "@/content/site-content";
import { pic } from "@/lib/media";

// Every Framer appear in the hero uses this spring; only delay/offset differ.
const S = { stiffness: 400, damping: 100, delay: 1 };

/** Homepage "Landing frame": darkened looping video framed by sliding bars, corner tabs and the menu bar. */
export function HomeHero({ c }: { c: Content["home"] }) {
  return (
    <section className="relative z-[1] h-[195vh] w-full overflow-hidden tablet:h-screen">
      {/* Video (brightness 50%, darken blend) */}
      <div className="absolute left-0 top-0 h-[95vh] w-full overflow-hidden brightness-50 tablet:top-[calc(50%-50vh)] tablet:h-screen">
        <div className="absolute inset-0 mix-blend-darken">
          <video autoPlay loop muted playsInline preload="metadata" className="block size-full bg-forest object-cover">
            <source src={pic(c.videoPhone)} media="(max-width: 809.98px)" type="video/mp4" />
            <source src={pic(c.video)} type="video/mp4" />
          </video>
        </div>
      </div>

      {/* Tablet + desktop frame */}
      <div className="max-tablet:hidden">
        <Appear from={{ x: -100 }} transition={S} className="absolute left-0 top-0 h-screen w-[60px] bg-forest" />
        <Appear from={{ x: 100 }} transition={S} className="absolute right-0 top-[calc(50%-50vh)] h-screen w-[60px] bg-forest" />
        <Appear from={{ y: -100 }} transition={S} className="absolute left-0 top-0 h-[60px] w-full bg-forest" />
        <Appear from={{ x: -300, y: -150, scale: 0 }} transition={S}
          className="absolute left-0 top-0 flex rounded-br-[60px] bg-forest pb-10 pl-[60px] pr-10 pt-[60px]">
          <p className="m-0 whitespace-pre text-center font-glacial text-[80px] uppercase leading-[1.2] tracking-[-3px] text-lime">{c.topWords}</p>
        </Appear>
        <Appear from={{ x: 500, y: 200, scale: 0 }} transition={S}
          className="absolute bottom-0 right-0 flex rounded-tl-[60px] bg-forest pb-[180px] pl-10 pr-[72px] pt-10">
          <h1 className="m-0 whitespace-pre text-center font-glacial text-[80px] font-bold uppercase leading-[1.2] tracking-[-3px] text-sun">{c.bottomWords}</h1>
        </Appear>
      </div>

      {/* Phone frame + headline (all breakpoints) */}
      <div className="absolute left-0 top-0 h-[95vh] w-full overflow-hidden tablet:inset-[0_-1px_0_0] tablet:h-screen tablet:w-auto">
        <div className="tablet:hidden">
          <Appear from={{ x: -100 }} transition={S} className="absolute left-0 top-[calc(50%-50vh)] h-screen w-[8%] bg-forest" />
          <Appear from={{ x: 100 }} transition={S} className="absolute right-0 top-[calc(50%-50vh)] h-screen w-[8%] bg-forest" />
          <Appear from={{ y: -100 }} transition={S} className="absolute left-0 top-0 h-[5%] w-full bg-forest" />
          <Appear from={{ x: -300, y: -150, scale: 0 }} transition={S}
            className="absolute left-0 top-0 flex rounded-br-[60px] bg-forest pb-8 pl-10 pr-8 pt-12">
            <p className="m-0 whitespace-pre text-center font-sans text-[40px] font-bold uppercase leading-10 tracking-[-3px] text-lime">{c.topWords}</p>
          </Appear>
          <Appear from={{ x: 500, y: 200, scale: 0 }} transition={S}
            className="absolute bottom-0 right-0 flex rounded-tl-[60px] bg-forest pb-10 pl-8 pr-10 pt-8">
            <p className="m-0 whitespace-pre text-center font-sans text-[40px] font-bold uppercase leading-10 tracking-[-3px] text-sun">{c.bottomWords}</p>
          </Appear>
        </div>

        <Appear transition={{ stiffness: 200, damping: 100, delay: 3 }}
          className="absolute left-1/2 top-1/2 h-[63px] w-[306px] -translate-x-1/2 -translate-y-1/2 tablet:left-[calc(50.0416%-251px)] tablet:top-[calc(46.25%-52px)] tablet:h-[104px] tablet:w-[502px] tablet:translate-x-0 tablet:translate-y-0">
          {/* "An all in-one creative agency": vector artwork exported from Framer */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pic(c.headline)} alt={c.headline?.alt ?? ""} className="absolute inset-0 size-full tablet:left-[calc(50%-250.5px)] tablet:top-[calc(50%-51.5px)] tablet:h-[103px] tablet:w-[501px]" />
        </Appear>
      </div>

      {/* Menu bar ("Other Pages") */}
      <Appear from={{ y: 100 }} transition={S}
        className="absolute bottom-0 left-0 flex h-screen w-full flex-col items-center justify-center gap-[10px] overflow-hidden bg-forest px-5 py-16 tablet:h-[160px] tablet:px-[60px] tablet:py-0">
        <HeroNav />
      </Appear>
    </section>
  );
}
