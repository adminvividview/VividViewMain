import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { LottieIcon } from "@/components/LottieIcon";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CallIcon, EmailIcon, LocationIcon } from "@/components/icons";
import { site } from "@/content/site";
import { EnquiryForm } from "./EnquiryForm";

const MAP =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.549024674291!2d78.40010671194726!3d17.433417101406075!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb91195939d959%3A0xbf9e1f50eeed7caa!2sThe%20Vivid%20View!5e0!3m2!1sen!2sae!4v1725265624813!5m2!1sen!2sae";

const contact = "font-work text-[12px] font-medium leading-[1.2] tracking-[-1px] text-white tablet:text-[14px] desktop:text-[18px]";

function Contacts() {
  return (
    <div className="flex w-full flex-col gap-2 tablet:w-auto desktop:w-full desktop:gap-[26px] desktop:pb-[18px]">
      <div className="flex flex-wrap items-center gap-4">
        <a href={site.contact.phoneHref} className="flex items-center gap-2">
          <CallIcon className="size-5 text-lime" />
          <span className={contact}>+91 90002 19712</span>
        </a>
        <a href="mailto:contact@thevividview.in" className="flex items-center gap-2">
          <EmailIcon className="size-5 text-lime" />
          <span className={contact}>contact@thevividview.in</span>
        </a>
      </div>
      <div className="flex items-center gap-2">
        <LocationIcon className="size-5 shrink-0 text-lime" />
        <p className={`${contact} text-[18px]! leading-[14px]! tablet:max-w-[323px] tablet:leading-[18px]! desktop:max-w-none desktop:leading-none!`}>1st Floor, Galton Centre, Vittal Rao Nagar, HITEC City, Hyderabad, Telangana 500081</p>
      </div>
    </div>
  );
}

export function LetsTalk() {
  return (
    <main className="w-full bg-forest pb-10 pt-8 tablet:pt-[90px] desktop:pt-[50px]">
      <div className="flex w-full flex-col gap-6 px-3 tablet:gap-[52px] tablet:px-8 desktop:flex-row desktop:px-[60px]">
        {/* left: heading, contacts, map */}
        <div className="flex w-full flex-col gap-6 tablet:gap-12 desktop:flex-1 desktop:gap-[76px]">
          <div className="flex items-center gap-4">
            <h3 className="whitespace-pre font-[Montserrat] text-[40px] font-bold uppercase leading-[52px] tracking-[-1px] text-lime tablet:text-[52px]">
              <TextReveal text="Let's Talk" y={100} trigger="mount" />
            </h3>
            <Appear from={{ scale: 0.5 }} transition={{ stiffness: 300, damping: 100 }} className="relative size-10 tablet:size-12">
              <LottieIcon src="/lottie/d48eb888_r79MTUYqrE.json" className="absolute -inset-1/4" />
            </Appear>
          </div>
          <Appear from={{ x: -150 }} transition={{ stiffness: 300, damping: 100 }} className="flex w-full flex-col gap-6 tablet:flex-row tablet:items-start tablet:justify-between desktop:flex-col">
            <Contacts />
            <iframe
              src={MAP}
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
            Let&apos;s solve your business challenges together. Whether it&apos;s boosting your digital presence, driving sales, or fostering growth, our expert team is here to craft a strategy tailored to your needs.
          </p>
          <Appear from={{ x: 150 }} transition={{ stiffness: 300, damping: 100 }} className="w-full">
            <EnquiryForm />
          </Appear>
        </div>
      </div>
      <WhatsAppButton />
    </main>
  );
}
