import { CategoryCard, type Category } from "@/components/our-work/CategoryCard";
import { LottieIcon } from "@/components/LottieIcon";
import { Appear } from "@/components/motion/Appear";
import { CountUp } from "@/components/motion/CountUp";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { media } from "@/lib/media";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/our-work");

// TODO(CMS): counts and cover images become fields on the service-category collection.
const CATEGORIES: Category[] = [
  { name: "Branding", title: "Branding", count: "50+", href: "/branding", image: media("https://framerusercontent.com/images/D8vmMsUqVVQZaU1Fc61WevkGJY.jpg") },
  { name: "Social Media managament", title: "Digital marketing", count: "10", href: "/digital-marketing", image: media("https://framerusercontent.com/images/YqEmsdhB1SKEXTHdumRyfktBCU.jpg") },
  { name: "Media Production", title: "media production", count: "11", href: "/media-production", image: media("https://framerusercontent.com/images/Ggmq5WTKdtIWcenT1JMYlu271FE.jpg") },
  { name: "Web development", title: "web development", count: "5", href: "/website-development", image: media("https://framerusercontent.com/images/vMIFidZr0mrgbVBQhplrKBcqMuM.jpg") },
];
const ENTER = [{ x: -150, d: 1.2 }, { x: 150, d: 1.2 }, { x: -150, d: 1.2 }, { x: 150, d: 1.5 }];

export default function OurWork() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center overflow-hidden bg-forest">
      <section data-name="Projects Frame" className="relative z-[1] flex w-full flex-col items-start gap-8 px-5 pb-[120px] pt-12 max-tablet:items-center tablet:px-[60px] tablet:pt-10">
        {/* Heading + counter */}
        <div className="flex w-full flex-col flex-wrap items-start justify-start gap-2 tablet:flex-row tablet:flex-nowrap tablet:items-end tablet:justify-between tablet:gap-0">
          <div className="relative flex w-full items-center gap-[10px] tablet:block tablet:h-16 tablet:w-[389px]">
            <h1 className="m-0 whitespace-pre font-glacial text-5xl font-normal uppercase leading-[48px] tracking-[-2px] text-white tablet:absolute tablet:left-0 tablet:top-1/2 tablet:-translate-y-1/2 tablet:text-[64px] tablet:leading-[64px]">
              Our Work
            </h1>
            <Appear from={{ scale: 0.5 }} transition={{ stiffness: 400, damping: 100, delay: 0.05 }}
              className="relative size-10 shrink-0 overflow-hidden tablet:absolute tablet:inset-y-0 tablet:right-0 tablet:size-16">
              <LottieIcon src="/lottie/a82155c3_jbmPwNMncv.json" className="absolute -left-7 -right-[29px] -bottom-[29px] aspect-square" />
            </Appear>
          </div>
          <div data-name="Projects done till now" className="flex items-center gap-2 pb-[2px]">
            <Appear from={{ y: 100, scale: 0.5 }} transition={{ stiffness: 300, damping: 100 }} className="flex items-start overflow-hidden rounded-[10px] max-tablet:items-center">
              <CountUp to={100} className="whitespace-pre font-display text-base font-medium leading-4 text-white tablet:text-[32px] tablet:leading-normal" />
              <span className="whitespace-pre font-display text-base font-medium uppercase leading-4 tracking-[-2px] text-white tablet:text-[32px] tablet:leading-9">+</span>
            </Appear>
            <h2 className="m-0 whitespace-pre font-display text-base font-medium capitalize leading-4 tracking-[-0.5px] text-white tablet:text-2xl tablet:uppercase tablet:leading-6 tablet:tracking-[-1px]">
              Projects and Counting
            </h2>
          </div>
        </div>

        {/* Intro */}
        <div className="flex w-full items-center justify-end pb-1">
          <p className="m-0 flex-1 whitespace-pre-wrap text-left font-display text-base tracking-[-0.5px] text-white tablet:flex-none tablet:whitespace-pre tablet:text-right tablet:text-2xl">
            <span className="tablet:hidden">Every project at Vivid View is custom-crafted to fit your unique brand vision. Tailored strategies, designs, and solutions ensure your story stands out and delivers impactful results.</span>
            <span className="max-tablet:hidden">{"Every project at Vivid View is custom-crafted to fit your unique\nbrand vision. Tailored strategies, designs, and solutions\nensure your story stands out and delivers impactful results."}</span>
          </p>
        </div>

        {/* Category grid */}
        <div data-name="Projects" className="flex w-full flex-col items-center gap-8 desktop:grid desktop:grid-cols-2 desktop:auto-rows-[350px]">
          {CATEGORIES.map((c, i) => (
            <CategoryCard key={c.href} c={c} fromX={ENTER[i].x} delay={ENTER[i].d} />
          ))}
        </div>
      </section>
      <WhatsAppButton />
    </main>
  );
}
