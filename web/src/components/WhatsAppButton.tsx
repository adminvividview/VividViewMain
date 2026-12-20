import { Appear } from "./motion/Appear";
import { site } from "@/content/site";

/** Fixed WhatsApp button, slides in from the right 3 s after load. */
export function WhatsAppButton() {
  return (
    <Appear from={{ x: 150 }} transition={{ stiffness: 300, damping: 100, delay: 3 }} className="fixed bottom-10 right-[10px] z-[9] size-6 tablet:right-5">
      <a href={site.contact.whatsapp} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="block size-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/svg/whatsapp.svg" alt="" className="size-full" />
      </a>
    </Appear>
  );
}
