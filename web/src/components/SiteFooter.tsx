"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Appear } from "./motion/Appear";
import { TextReveal } from "./motion/TextReveal";
import { FooterNav } from "./NavLinks";
import { CallIcon, EmailIcon, FacebookIcon, FlareIcon, InstagramIcon, LinkedInIcon, LocationIcon } from "./icons";
import { pic } from "@/lib/media";
import { NewsletterForm } from "./NewsletterForm";
import { telHref } from "@/lib/tel";
import { useSettings } from "./Settings";

const contactText = "font-work text-base font-medium tracking-[-1px] text-white whitespace-pre";

/** Site-wide footer (Framer component "dhENR"): logo, "Let's create together" + Hire Us, menu, newsletter, contacts. */
export function SiteFooter() {
  const s = useSettings();
  return (
    <div className="relative z-[9] w-full bg-forest desktop:min-h-screen">
      <footer className="relative flex w-full flex-col desktop:min-h-screen items-center justify-center gap-6 overflow-hidden px-5 pb-10 pt-16 tablet:justify-between tablet:gap-10 tablet:px-[60px] tablet:py-10">
        {/* Logo */}
        <div className="relative flex h-auto w-[93%] flex-col items-center justify-center gap-[10px] tablet:h-[60px] tablet:flex-row">
          <Appear as="a" href="/" from={{ y: 10, scale: 0.5 }} trigger="inView" className="relative z-[1] block h-[43px] w-20 tablet:h-[60px] tablet:w-[112px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pic(s.logo)} alt="Vivid View" className="size-full object-contain" />
          </Appear>
        </div>

        {/* Let's create together + Hire Us */}
        <div className="relative h-[141px] w-full tablet:h-[79px] tablet:w-1/2 desktop:h-[max(190px,calc((100vh-80px)*0.19))] desktop:w-[80%]">
          <div className="absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2 text-center tablet:top-[46%] tablet:whitespace-pre desktop:top-1/2 desktop:whitespace-pre-wrap">
            <p className="m-0 font-display text-[54px] font-extrabold uppercase leading-[48px] tracking-[-3px] text-white tablet:text-[92px] tablet:leading-[120px] tablet:tracking-[-5px] desktop:text-[100px] desktop:leading-[92px]">
              <TextReveal text={s.footerLine1} /><br className="max-tablet:hidden desktop:inline" /> <TextReveal text={s.footerLine2} startDelay={0.13} />
            </p>
          </div>
          <motion.div
            className="absolute left-1/2 top-1/2"
            initial={{ opacity: 0, x: "-50%", y: "-50%", scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 400, damping: 100, delay: 0.4 } }}
            viewport={{ once: true }}
          >
            {/* Hover: circle grows 140→240px (phone 70→108px) like Framer, with an overshooting "curvy" ease. Text keeps its size. */}
            <Link href={s.ctaLink} className="group relative flex size-[70px] items-center justify-center no-underline tablet:size-[140px]">
              <span aria-hidden className="absolute inset-0 rounded-full bg-crimson transition-transform duration-700 ease-[cubic-bezier(0.34,1.8,0.5,1)] group-hover:scale-[1.543] group-focus-visible:scale-[1.543] tablet:group-hover:scale-[1.714] tablet:group-focus-visible:scale-[1.714]" />
              <span className="relative z-[1] whitespace-pre font-[Montserrat] text-base font-bold uppercase tracking-[-2px] text-sun tablet:text-2xl">{s.ctaLabel}</span>
            </Link>
          </motion.div>
        </div>

        {/* Live tablet: the menu sits 80px higher, overlapping the headline block */}
        <div className="flex w-full flex-col items-center tablet:-mt-20 desktop:mt-0">
          <FooterNav />
        </div>

        <div className="relative flex w-full flex-col items-center justify-center gap-10 tablet:-mt-10 desktop:mt-0">
          {/* Newsletter */}
          <div className="flex w-full flex-col items-start justify-start gap-[10px] tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-0">
            <p className="z-[1] m-0 w-full font-display font-medium leading-6 text-white tablet:w-[491px]">
              <TextReveal text={s.newsletterText} by="char" y={100} stagger={0.008} transition={{ stiffness: 300, damping: 100, delay: 0.25 }} />
            </p>
            <Appear as="div" trigger="inView" from={{ y: 150 }} transition={{ stiffness: 600, damping: 100, delay: 0.2 }} className="w-full tablet:w-[400px]">
              <NewsletterForm
                formClass="relative flex w-full items-start gap-5"
                inputClass="h-10 min-w-0 flex-1 rounded-lg border-b border-white/0 bg-sun/27 px-3 font-sans text-sm text-white outline-none placeholder:text-white/80"
                buttonClass="h-10 w-[95px] cursor-pointer rounded-lg bg-sun font-sans text-sm font-semibold text-forest"
              />
            </Appear>
          </div>

          {/* Contacts + socials */}
          <div className="mt-[51px] flex w-full flex-col items-center justify-center gap-6 tablet:mt-[58px] tablet:items-stretch desktop:mt-0 tablet:justify-start desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-0">
            <div className="order-0 flex w-[284px] flex-col items-center justify-center gap-2 tablet:w-[380px] desktop:items-start desktop:justify-start desktop:self-stretch">
              <div className="flex w-full flex-col items-center gap-2 desktop:h-6 desktop:flex-row desktop:justify-between">
                {/* Live site bug: this "Blogs" link points to https://+919000219712. Linked to /blogs here (decision pending). */}
                <Appear as="a" href="/blogs" trigger="inView" from={{ y: 50 }} className="flex items-center gap-1 no-underline desktop:gap-2">
                  <FlareIcon className="size-5 text-lime" /><span className={contactText + " uppercase"}>{s.blogsLabel}</span>
                </Appear>
              </div>
              <div className="flex w-full flex-col items-center gap-2 desktop:h-6 desktop:flex-row desktop:justify-between">
                <Appear as="a" href={telHref(s.phone)} trigger="inView" from={{ y: 50 }} className="flex items-center gap-1 no-underline desktop:gap-2">
                  <CallIcon className="size-5 text-lime" /><span className={contactText}>{s.phone}</span>
                </Appear>
                <Appear as="a" href={`mailto:${s.email}`} trigger="inView" from={{ y: 50 }} className="flex items-center gap-1 no-underline desktop:gap-2">
                  <EmailIcon className="size-5 text-lime" /><span className={contactText}>{s.email}</span>
                </Appear>
              </div>
              <Appear as="a" href={s.mapsUrl} target="_blank" rel="noopener" trigger="inView" from={{ y: 50 }} className="flex w-full items-start justify-center gap-1 no-underline desktop:gap-2">
                <LocationIcon className="size-5 shrink-0 text-lime" />
                <p className="m-0 flex-1 whitespace-pre text-justify font-display text-sm font-medium capitalize leading-4 tracking-[-0.5px] text-white tablet:whitespace-pre-wrap tablet:text-base tablet:leading-[1.2]">
                  {s.address}
                </p>
              </Appear>
            </div>
            <div className="order-1 flex h-[30px] w-full flex-col items-center justify-center gap-1 tablet:w-auto tablet:items-end desktop:w-[345px]">
              <div className="flex items-center justify-center gap-10 tablet:gap-8 desktop:justify-end">
                {[
                  { href: s.instagram, label: "Instagram", Icon: InstagramIcon },
                  { href: s.facebook, label: "Facebook", Icon: FacebookIcon },
                  { href: s.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
                ].map(({ href, label, Icon }) => (
                  <motion.a key={label} href={href} target="_blank" rel="noopener" aria-label={label}
                    whileHover={{ scale: 1.1 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="flex size-[30px] items-center justify-center rounded-full bg-lime text-forest tablet:size-9">
                    <Icon className="size-[22px]" />
                  </motion.a>
                ))}
              </div>
            </div>
          </div>

          <Appear trigger="inView" className="order-2 h-px w-full bg-line/20" />

          <div className="order-3 flex w-full items-center justify-center">
            <p className="m-0 font-sans text-sm leading-[14px] text-lime">
              <TextReveal text={s.copyright} y={100} stagger={0.05} transition={{ stiffness: 300, damping: 100, delay: 0.25 }} />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
