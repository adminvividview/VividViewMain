import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { media } from "@/lib/media";
import { ServiceVideo } from "./ServiceVideo";

type Service = {
  no: string;
  title: string;
  bullets: string[];
  desc: string;
  video: string;
  /** section bg, accent (number/title/list heading/bullets), description colour */
  bg: string;
  accent: string;
  text: string;
};

const SERVICES: Service[] = [
  {
    no: "01", title: "branding", video: "0RCv1DtN5u7uTQSXNlx7PTqB5Y.mp4", bg: "bg-ink", accent: "text-lime", text: "text-white",
    bullets: ["Logo design", "Brand guidelines", "Packaging design", "Brand strategy", "Visual identity", "Brand positioning"],
    desc: "We craft distinctive brand identities that make businesses stand out and build recognition and trust with your audience.",
  },
  {
    no: "02", title: "digital marketing", video: "xbzg7mqPVKETluj1Bg6Kp7atyg.mp4", bg: "bg-crimson", accent: "text-sun", text: "text-white",
    bullets: ["Social media marketing", "Conversion rate optimization", "Content marketing strategy", "Pay-per-click advertising", "Influencer marketing", "Analytics and performance tracking"],
    desc: "Our digital marketing strategies include social media marketing, PPC campaigns, and email marketing, tailored to meet your goals and connect you with the right audience.",
  },
  {
    no: "03", title: "E-Commerce solutions", video: "PXLGyKXLQhhZAAnNjQtkSuYpY.mp4", bg: "bg-sun", accent: "text-crimson", text: "text-forest",
    bullets: ["Lead Generation", "Conversion", "Sales Growth", "Brand strategy", "SEO", "Visual Content Creation"],
    desc: "Our e-commerce solutions drive leads, optimize conversions, and boost sales with expert SEO and engaging content for lasting results.",
  },
  {
    no: "04", title: "media production", video: "ODj4uhDL1NDXY6xiV4ya9N75Y.mp4", bg: "bg-lime", accent: "text-forest", text: "text-forest",
    bullets: ["Social Media Reels", "Influencer Collaborations", "Photography", "Video Editing", "Special Effects (VFX, CGI, Green Screen)", "Ads"],
    desc: "Our media team creates captivating visuals, from dynamic videos with seamless edits to high-quality imagery that enhances brand storytelling. We bring ideas to life with lasting impact.",
  },
  {
    no: "05", title: "Graphic design", video: "hFgzHMnApNfj4OKun4yS2o4DI.mp4", bg: "bg-ink", accent: "text-lime", text: "text-white",
    bullets: ["Logo design", "Marketing materials", "Packaging design", "Web UI assets", "Custom illustrations", "Social media graphics"],
    desc: "Our team creates eye-catching visuals that reflect your brand, designing everything from logos and brochures to social media graphics and packaging.",
  },
  {
    no: "06", title: "web and app development", video: "xZ89SaGHfjUlmmAZeRqgH1DEXo.mp4", bg: "bg-forest", accent: "text-lime", text: "text-white",
    bullets: ["Custom Design", "UI/UX Optimization", "CMS Integration", "Backend Integration", "Maintenance", "Domain management"],
    desc: "We provide all-inclusive app and website creation, inclusive of tailored designs, adaptable lay-outs, and UI/UX enhancement. From consolidating backend to app store roll-outs and continual upkeep, we guarantee unhindered operation on all interfaces.",
  },
  {
    no: "07", title: "search engine optimization (SEO)", video: "usMeU7O1k4xNXbZ0kkbfnYbrAuo.mp4", bg: "bg-crimson", accent: "text-lime", text: "text-white",
    bullets: ["On-page SEO", "Off-page SEO", "Technical SEO", "Keyword research", "Performance reports", "Local SEO optimization"],
    desc: "Our SEO services enhance your website’s visibility on search engines through on-page and off-page optimization, keyword research, and content creation.",
  },
];

function Hero() {
  return (
    <section className="relative z-[1] flex h-screen w-full flex-col items-start gap-8 overflow-hidden bg-forest pb-[120px]">
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center">
        <Appear from={{ scale: 0.1 }} transition={{ stiffness: 300, damping: 100 }} className="relative min-h-0 w-full flex-1 overflow-hidden">
          <picture>
            <source media="(min-width: 810px)" srcSet={media("images/pxtSKBOHFdgQkLyGghujzTQdHw.png")} />
            <img src={media("images/YDkxrlh0DWlZF54vRDCTLaTEeCQ.jpg")} alt="" className="absolute inset-0 size-full object-cover" />
          </picture>
        </Appear>
      </div>
      <div className="relative flex w-full flex-col items-center gap-10 tablet:items-start tablet:px-[60px] tablet:pl-10 desktop:flex-row desktop:items-end desktop:justify-between desktop:p-0">
        <div className="relative flex w-full items-center justify-center desktop:flex-1 desktop:self-stretch">
          <div className="flex items-center gap-4 desktop:absolute desktop:inset-x-0 desktop:top-1/2 desktop:-translate-y-1/2 desktop:pl-[60px]">
            <h1 className="whitespace-pre font-glacial text-[48px] uppercase leading-[48px] tracking-[-2px] text-lime tablet:text-[64px] tablet:leading-[64px]">
              <TextReveal text="Our Services" y={100} trigger="mount" />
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
            <TextReveal text="Yes, we ✎ design brands, make ❊ websites, and ☞ build digital products, but really we do so much more." trigger="mount" />
          </p>
        </div>
      </div>
    </section>
  );
}

function ServicePanel({ s, z }: { s: Service; z: number }) {
  return (
    <section className={`sticky top-0 flex h-screen w-full flex-col items-center gap-6 overflow-hidden pt-4 tablet:gap-10 tablet:pt-10 desktop:block desktop:p-0 ${s.bg}`} style={{ zIndex: z }}>
      {/* number + title */}
      <div className="flex w-full items-end justify-center gap-4 p-2 desktop:absolute desktop:left-1/2 desktop:top-[60px] desktop:w-max desktop:-translate-x-1/2">
        <p className={`font-[Inter] text-[24px] font-bold leading-10 tracking-[-0.75px] tablet:text-[32px] ${s.accent}`}>{s.no}</p>
        <h1 className={`text-center font-display text-[32px] font-bold uppercase leading-none tracking-[-1px] tablet:text-[48px] ${s.accent}`}>{s.title}</h1>
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-6 px-5 tablet:px-[60px] desktop:absolute desktop:inset-0 desktop:flex-row desktop:items-end desktop:justify-between desktop:gap-0">
        <Appear trigger="inView" from={{ x: -150, opacity: 0 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col items-center gap-4 desktop:h-[554px] desktop:w-[400px] desktop:items-start">
          <h2 className={`font-display text-[24px] font-semibold capitalize leading-none tracking-[-1px] tablet:text-[32px] ${s.accent}`}>Typical project includes</h2>
          <ul className="flex flex-wrap justify-center gap-6 desktop:justify-start">
            {s.bullets.map((b) => (
              <li key={b} className={`w-[150px] font-display text-[16px] font-semibold leading-none tracking-[-0.5px] tablet:w-[185px] desktop:text-[22px] ${s.accent}`}>
                • {b}
              </li>
            ))}
          </ul>
        </Appear>

        <ServiceVideo
          src={media(`videos/${s.video}`)}
          className="order-last h-[60vh] w-[260px] rounded-t-[32px] object-cover tablet:w-[300px] desktop:order-none desktop:w-[20%]"
        />

        <Appear trigger="inView" from={{ x: 150, opacity: 0 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col items-center desktop:h-[554px] desktop:w-[400px] desktop:items-start">
          <p className={`text-balance text-center font-display text-[18px] font-medium leading-[1.1] tracking-[-1px] tablet:text-[22px] desktop:text-left desktop:text-[26px] desktop:leading-[26px] ${s.text}`}>{s.desc}</p>
        </Appear>
      </div>
    </section>
  );
}

export function OurServices() {
  return (
    <main className="flex w-full flex-col bg-white">
      <Hero />
      {SERVICES.map((s, i) => (
        <ServicePanel key={s.no} s={s} z={i + 3} />
      ))}
      <WhatsAppButton />
    </main>
  );
}
