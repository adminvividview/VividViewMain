import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LISTINGS, type Section } from "@/content/projects";
import { getProjects } from "@/lib/cms";
import { ProjectStack } from "./ProjectStack";

/** Shared layout of /branding, /digital-marketing, /media-production, /website-development. */
export async function CategoryListing({ section }: { section: Section }) {
  const l = LISTINGS[section];
  return (
    <main className="relative flex w-full flex-col items-start gap-16 bg-ink pt-[60px] tablet:gap-0">
      <header className="sticky top-8 flex w-full flex-col items-start gap-4 overflow-hidden px-5 pb-16 tablet:top-10 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-0 tablet:px-[60px] tablet:pb-20 desktop:pb-[60px]">
        <h1 className="relative z-[1] m-0 w-full whitespace-pre-wrap text-left font-glacial text-[40px] font-normal uppercase leading-10 tracking-[-2px] text-lime tablet:w-auto tablet:whitespace-pre tablet:text-5xl tablet:leading-[64px] desktop:text-[64px]">
          <TextReveal text={l.title} y={100} trigger="mount" />
        </h1>
        <div className="flex items-center gap-2 overflow-hidden tablet:h-10">
          <Appear from={{ y: 50, scale: 0.5 }} transition={{ stiffness: 400, damping: 100, delay: 0.5 }}>
            <h6 className="m-0 whitespace-pre font-display text-base font-bold leading-4 tracking-[-1px] text-lime tablet:text-[26px] tablet:leading-6 desktop:text-2xl">
              {l.count}
            </h6>
          </Appear>
          <h6 className="relative z-[1] m-0 whitespace-pre font-display text-base font-bold leading-4 tracking-[-1px] text-lime tablet:text-[26px] tablet:leading-6 desktop:text-2xl">
            <TextReveal text="Projects Completed" y={100} trigger="mount" />
          </h6>
        </div>
      </header>
      <ProjectStack projects={await getProjects(section)} tabs={l.tabs} tabletTabs={l.tabletTabs} phoneTabs={l.phoneTabs} />
      <WhatsAppButton />
    </main>
  );
}
