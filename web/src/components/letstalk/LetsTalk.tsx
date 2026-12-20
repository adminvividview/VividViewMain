import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CallIcon, EmailIcon, LocationIcon } from "@/components/icons";
import type { SiteSettings } from "@/components/Settings";
import { telHref } from "@/lib/tel";
import type { Content } from "@/content/site-content";
import { EnquiryForm } from "./EnquiryForm";

const contact = "font-work text-[12px] font-medium leading-[1.2] tracking-[-1px] text-white tablet:text-[14px] desktop:text-[18px]";

function Contacts({ s }: { s: SiteSettings }) {
  return (
    <div className="flex w-full flex-col gap-2 tablet:w-auto desktop:w-full desktop:gap-[26px] desktop:pb-[18px]">
      <div className="flex flex-wrap items-center gap-4">
        <a href={telHref(s.phone)} className="flex items-center gap-2">
          <CallIcon className="size-5 text-lime" />
          <span className={contact}>{s.phone}</span>
        </a>
        <a href={`mailto:${s.email}`} className="flex items-center gap-2">
          <EmailIcon className="size-5 text-lime" />
          <span className={contact}>{s.email}</span>
        </a>
      </div>
      <div className="flex items-center gap-2">
        <LocationIcon className="size-5 shrink-0 text-lime" />
        <p className={`${contact} text-[18px]! leading-[14px]! tablet:max-w-[323px] tablet:leading-[18px]! desktop:max-w-none desktop:leading-none!`}>{s.address.replace(/\n/g, " ")}</p>
      </div>
    </div>
  );
}

export function LetsTalk({ c, s }: { c: Content["lets-talk"]; s: SiteSettings }) {
  return (
    <main className="w-full bg-forest pb-10 pt-8 tablet:pt-[90px] desktop:pt-[50px]">
      <div className="flex w-full flex-col gap-6 px-3 tablet:gap-[52px] tablet:px-8 desktop:flex-row desktop:px-[60px]">
        {/* left: heading, contacts, map */}
        <div className="flex w-full flex-col gap-6 tablet:gap-12 desktop:flex-1 desktop:gap-[76px]">
          <div className="flex items-center gap-4">
            <h3 className="whitespace-pre font-[Montserrat] text-[40px] font-bold uppercase leading-[52px] tracking-[-1px] text-lime tablet:text-[52px]">
              <TextReveal text={c.title} y={100} trigger="mount" />
            </h3>
            <Appear from={{ scale: 0.5 }} transition={{ stiffness: 300, damping: 100 }} className="relative size-10 tablet:size-12">
              <LottieIcon src="/lottie/d48eb888_r79MTUYqrE.json" className="absolute -inset-1/4" />
            </Appear>
          </div>
          <Appear from={{ x: -150 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col gap-6 tablet:flex-row tablet:items-start tablet:justify-between desktop:flex-col">
            <Contacts s={s} />
            <iframe
              src={s.mapEmbed}
              title="The Vivid View on Google Maps"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[150px] w-full rounded-2xl border-0 tablet:w-[300px] desktop:h-[588px] desktop:w-full"
            />
          </Appear>
        </div>

        {/* right: intro + form */}
        <div className="flex w-full flex-col gap-10 tablet:gap-12 desktop:flex-1 desktop:gap-14">
          <p className="text-justify font-[Inter] text-[14px] leading-[14px] tracking-[-1px] text-white tablet:text-[16px] tablet:leading-6 desktop:text-[20px]">
            {c.intro}
          </p>
          <Appear from={{ x: 150 }} transition={{ stiffness: 300, damping: 100 }} className="w-full">
            <EnquiryForm c={c.form} />
          </Appear>
        </div>
      </div>
      <WhatsAppButton />
    </main>
  );
}
