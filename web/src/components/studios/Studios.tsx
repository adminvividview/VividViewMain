/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ArrowBackIcon } from "@/components/icons";
import { media } from "@/lib/media";
import { PhoneShowcase, Showcase } from "./Showcase";

const img = (f: string) => media(`images/${f}`);
const h48 = "font-display text-[40px] font-bold uppercase leading-none tracking-[-1px] tablet:text-[48px]";

/*
 * NOTE: the live page is an unfinished draft. Placeholder copy ("AD type 1", "blah…",
 * "1-3 lines about rupesh asdasd", "Title for BTS", "Project 1") is reproduced as-is and
 * marked TODO(CMS) so it can be replaced with real content once the CMS is connected.
 */

function Header() {
  // Live: a background Vimeo embed (video 906406138, muted autoplay loop, no controls), letterboxed on black.
  // TODO(CMS): move this video to the site's own media hosting.
  return (
    <section className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-black">
      <iframe
        src="https://player.vimeo.com/video/906406138?muted=1&autoplay=1&autopause=0&controls=0&loop=1"
        title="Vivid View Studios showreel"
        allow="autoplay; fullscreen; picture-in-picture"
        className="pointer-events-none absolute inset-0 size-full border-0"
        tabIndex={-1}
      />
      <div className="relative flex items-center gap-4">
        <h1 className="whitespace-pre font-glacial text-[40px] uppercase leading-none tracking-[-2px] text-lime tablet:text-[64px]">
          <TextReveal text="vivid view studios" y={100} trigger="mount" />
        </h1>
        <Appear from={{ scale: 0.5 }} transition={{ stiffness: 300, damping: 100, delay: 0.3 }} className="relative size-10 tablet:size-14">
          <LottieIcon src="/lottie/c418976f_J2meVyLnyy.json" className="absolute -inset-1/4" />
        </Appear>
      </div>
      <Appear from={{ scale: 0.5, y: 100 }} transition={{ stiffness: 300, damping: 100, delay: 0.4 }} className="absolute bottom-[60px] left-1/2 h-[45px] w-16 -translate-x-1/2">
        <LottieIcon src="/lottie/f8fd3edd_MSLOfWYGLX.json" className="size-full" />
      </Appear>
    </section>
  );
}

function WhatWeDo() {
  return (
    <section className="flex h-screen w-full flex-col gap-12 bg-forest px-5 py-10 tablet:px-[60px]">
      <div className="flex flex-col justify-between gap-8 tablet:flex-row tablet:gap-6">
        <h2 className={`${h48} text-lime tablet:w-[358px] desktop:w-[773px]`}>
          <span className="flex flex-col gap-2">
            <span>what we<span className="tablet:hidden"> do at</span></span>
            <span className="hidden tablet:block">do at</span>
            <span>vivid view studios</span>
          </span>
        </h2>
        <p className="font-display text-[18px] leading-[26px] tracking-[-0.5px] text-lime tablet:w-[269px] tablet:text-[24px] desktop:w-[580px]">
          Vivid Studios is your go-to creative agency for all your multimedia production needs. From commercial ads to social media reels and theatrical ads, we bring your vision to life with stunning visuals and compelling storytelling.
        </p>
      </div>
      <img src={img("5yiIjIRUT66Ak3uBDgfq2eMu4A.jpg")} alt="Vivid Studios shoot" className="h-[266px] w-full rounded-2xl object-cover tablet:h-[232px] desktop:h-[306px]" />
    </section>
  );
}

function ProjectTypes() {
  return (
    <section className="flex w-full flex-col gap-4 bg-forest px-5 pb-0 pt-10 max-tablet:h-[1948px] tablet:gap-2.5 tablet:px-[60px] tablet:pb-5 tablet:pt-20 desktop:h-screen desktop:gap-10 desktop:pb-20">
      <h2 className={`${h48} text-lime`}>Type of projects we handle</h2>
      {/* TODO(CMS): placeholder copy on live */}
      <p className="self-end [overflow-wrap:anywhere] font-[Inter] text-[18px] leading-[26px] tracking-[-1px] text-lime tablet:w-[314px] tablet:text-[24px] desktop:-mt-[30px] desktop:w-[387px]">
        a mini para on what type of ads we do blah blahblahblahblahblahblahblahblahblahblahblahblahblah
      </p>
      {/* Phone: tiles stick and stack (top 250 + 5px each) with their own colour order; tablet: one column; desktop: one row. */}
      <div className="mt-[116px] flex flex-col gap-6 tablet:mt-[166px] tablet:gap-8 desktop:mt-10 desktop:grid desktop:grid-cols-6 desktop:gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            style={{ top: 245 + n * 5 }}
            className={`sticky flex h-60 items-center justify-center rounded-2xl tablet:static desktop:h-[236px] ${n % 2 ? "bg-sun" : "bg-crimson"} ${n === 3 || n === 6 ? "max-tablet:bg-lime" : ""} ${n === 5 ? "max-tablet:bg-crimson" : ""}`}
          >
            <p className="font-glacial text-[20px] uppercase leading-none tracking-[-1px] text-black tablet:text-[19px] desktop:text-[32px]">AD type {n}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const TEAM = [
  { name: "Ravi", role: "Director, Script Writer & Line Producer", image: "ock2UN7PMAAp08QYGcKtJtPF3M.jpg" },
  { name: "SRIKANTH", role: "Director of Photography", image: "9ZTRdlqjVFNWV81fFv65GfBGsM.jpg" },
  { name: "RAHUL", role: "Director of Photography", image: "6wOgj4YxcEQO6N0iQGBf8IyEY0U.jpg" },
  { name: "Nani", role: "Script Writer & Lead Editor", image: "ccFih9YjrYFgOTSZ2PFjIWFIpM.jpg" },
  { name: "Pavan", role: "VIDEO EDITOR", image: "IvFYXbmtxZ4hC7ayoe5H7jpyg6Q.jpg" },
  { name: "deepika", role: "PHOTOGRAPHER", image: "APN6HnfYXTSgndJQSwnAZzNNkOM.jpg" },
  { name: "harshika", role: "SHOOT STYLIST", image: "4BK9JEaXjSuu7IpOI5yav6PFNU.jpg" },
  { name: "sumegha", role: "SHOOT STYLIST", image: "pL718eUqvdYDgaboZUZlkO3Gx8.jpg" },
];

function Team() {
  return (
    <section className="w-full">
      <div className="relative h-screen w-full overflow-hidden bg-[#090506]">
        <img src={img("pAjZO6AC0DFGlgrIBFRuE6vLLnE.jpg")} alt="Rupesh Poshetwar" className="absolute inset-0 size-full object-cover" />
        <div className="relative flex h-full flex-col px-5 pt-10 tablet:px-[60px] tablet:pt-20">
          <h2 className={`${h48} text-lime`}>The brain and heart behind vivid view studios</h2>
          <div className="mt-[139px] flex max-w-[493px] flex-col gap-2 tablet:mt-[83px]">
            <h3 className="font-display text-[44px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[80px] tablet:leading-[72px]">rupesh poshetwar</h3>
            <p className="font-display text-[20px] font-medium leading-7 text-white">CEO of VIVID STUDIOS</p>
            {/* TODO(CMS): placeholder copy on live */}
            <p className="mt-4 font-display text-[24px] font-medium leading-6 tracking-[-1px] text-white">1-3 lines about rupesh asdasd asdasdasdasd</p>
          </div>
        </div>
      </div>
      <div className="flex h-[2408px] w-full flex-col gap-[190px] bg-[#dedede] px-5 py-20 tablet:h-[1896px] tablet:px-[60px] desktop:h-auto desktop:gap-10">
        <h2 className={`${h48} text-crimson`}>Meet the team behind vivd studios</h2>
        <div className="mx-auto grid grid-cols-1 gap-6 tablet:grid-cols-2 tablet:gap-10 desktop:grid-cols-4">
          {TEAM.map((m) => (
            <div key={m.name} className="relative flex h-60 w-[180px] flex-col justify-end overflow-hidden rounded-xl p-2 tablet:h-[360px] tablet:w-[250px] tablet:p-6">
              <img src={img(m.image)} alt={m.name} className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
              <div className="relative flex flex-col gap-1 tablet:gap-2">
                <p className="font-work text-[32px] font-semibold uppercase leading-6 tablet:leading-[26px] tracking-[-1px] text-lime">{m.name}</p>
                <p className="font-work text-[8px] capitalize leading-[8px] text-lime tablet:text-[16px] tablet:leading-[1.2] tablet:tracking-[-1px]">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BehindTheScenes() {
  // Live: the video has no source; only its poster image shows.
  return (
    <section className="flex w-full flex-col items-center gap-8 bg-forest px-5 pb-[22px] pt-[60px] tablet:h-screen tablet:px-[60px] tablet:pb-[60px]">
      {/* TODO(CMS): placeholder title + real BTS video */}
      <h2 className={`${h48} text-center text-lime`}>Title for BTS</h2>
      <img src={img("5ILRvlYXf72kHSVHqpa3snGzjU.jpg")} alt="" className="h-[250px] w-full rounded-2xl object-cover tablet:h-[414px]" />
    </section>
  );
}

function BestWork() {
  return (
    <section className="relative flex w-full flex-col gap-8 bg-forest px-5 pb-20 pt-20 tablet:min-h-screen tablet:px-[60px] tablet:pb-10 tablet:pt-[60px] desktop:min-h-0 desktop:pb-20 desktop:pt-20">
      <h2 className={`${h48} text-lime`}>Our best work</h2>
      {/* TODO(CMS): placeholder project tiles on live */}
      <div className="mt-[158px] grid grid-cols-1 gap-10 desktop:mt-0 desktop:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex h-[207px] tablet:h-[108px] desktop:h-[323px] items-center justify-center rounded-2xl bg-sun">
            <p className="font-display text-[28px] font-bold uppercase tracking-[-1px] text-black">Project {n}</p>
          </div>
        ))}
      </div>
      <Link href="/media-production" className="mx-auto mt-2 flex h-[42px] w-[206px] shrink-0 items-center tablet:mt-auto desktop:mt-2 justify-center gap-3 rounded-3xl bg-lime font-[Inter] text-[16px] font-semibold text-forest">
        View more work <ArrowBackIcon className="size-5 rotate-[135deg]" />
      </Link>
    </section>
  );
}

export function Studios() {
  return (
    <main className="w-full bg-forest">
      <Header />
      <WhatWeDo />
      <Showcase />
      <PhoneShowcase />
      <ProjectTypes />
      <Team />
      <BehindTheScenes />
      <BestWork />
      <WhatsAppButton />
    </main>
  );
}
