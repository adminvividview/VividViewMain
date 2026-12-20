import { ArrowBackIcon, InstagramIcon } from "@/components/icons";
import { Appear } from "@/components/motion/Appear";
import { TextReveal } from "@/components/motion/TextReveal";
import { RichText, richTextPlain } from "@/components/RichText";
import { media } from "@/lib/media";
import type { CmsImage, Project, RichText as RichTextData } from "@/content/projects";
import type { Content } from "@/content/site-content";
import { InViewVideo } from "./InViewVideo";
import { Ticker } from "./Ticker";

/*
 * Project detail page shared by /branding/*, /digital-marketing/*, /media-production/*,
 * /website-development/* (four Framer CMS templates with the same top half).
 * Differences per section, copied from the live templates:
 *  - branding:            overview above the banner; banner 480px / r37; "Brand COLLATERAL" 2-col gallery
 *  - digital-marketing:   "RESULTs" — rows of two white screenshot cards
 *  - media-production:    "Reels" — 2 rows of 3 videos; "Images" ticker
 *  - website-development: "View Live Website" button with arrow; design-system banner (80vh)
 */

const LABEL = "m-0 font-sans text-2xl font-semibold uppercase leading-6 tracking-[-1px] text-lime";
const BODY_P = "m-0 font-display text-base font-medium leading-5 tracking-[-0.5px] text-white tablet:text-[19px] tablet:leading-6 tablet:tracking-normal desktop:text-xl";
const RT = { p: BODY_P, ol: "m-0 list-inside list-decimal p-0 font-display text-base font-medium leading-5 tracking-[-0.5px] text-white tablet:text-[19px] tablet:leading-6 tablet:tracking-normal desktop:text-xl", ul: "m-0 list-inside list-disc p-0", li: "[&>p]:inline", strong: "font-bold" };
const SPRING = { stiffness: 300, damping: 100 };

function Img({ img, className, sizes, eager }: { img: CmsImage; className?: string; sizes?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={media(img.src)} alt={img.alt ?? ""} width={img.width} height={img.height} sizes={sizes}
      loading={eager ? "eager" : "lazy"} className={`block size-full object-cover object-center ${className ?? ""}`} />
  );
}

/** Banner: scales in from 0.5. On phones Framer shows a 350px square, using the mobile image where one exists. */
function Banner({ p, className }: { p: Project; className: string }) {
  const hero = p.heroImage ?? p.mobileImage;
  if (!hero) return null;
  const mobile = p.section === "branding" || p.section === "media-production" ? p.mobileImage : null;
  return (
    <Appear from={{ scale: 0.5 }} transition={{ ...SPRING, delay: 0 }} trigger="inView"
      className={`relative overflow-hidden ${p.section === "website-development" ? "" : "max-tablet:aspect-square max-tablet:h-auto max-tablet:w-[350px] max-tablet:self-center"} ${className}`}>
      <picture>
        {mobile ? <source media="(max-width: 809.98px)" srcSet={media(mobile.src)} /> : null}
        <Img img={hero} eager />
      </picture>
    </Appear>
  );
}

function Overview({ value, label }: { value: RichTextData; label: string }) {
  // Framer reveals a single plain paragraph character by character; richer content renders as is.
  const plainParagraph = Array.isArray(value) && value.length === 2 && JSON.stringify(value).split("[4,").length === 2;
  return (
    <div data-name="Overview" className="flex w-full flex-col items-start gap-4 overflow-hidden">
      <p className={LABEL}>{label}</p>
      <div className="w-full whitespace-pre-wrap break-words">
        {plainParagraph ? (
          <p className={BODY_P}><TextReveal text={richTextPlain(value)} by="char" y={10} stagger={0.004} /></p>
        ) : (
          <RichText value={value} classes={RT} />
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex w-min flex-col items-start gap-2 max-tablet:items-center">
      <p className="m-0 whitespace-pre font-sans text-xl font-semibold uppercase leading-5 tracking-[-1px] text-lime">{label}</p>
      <p className="m-0 whitespace-pre font-sans text-base font-medium capitalize leading-5 tracking-[-1px] text-white">{value ?? ""}</p>
    </div>
  );
}

export function ProjectDetail({ p, l }: { p: Project; l: Content["our-work"]["labels"] }) {
  const s = p.section;
  const isWeb = s === "website-development";
  return (
    <main className={`flex min-h-screen w-full flex-col items-center overflow-hidden bg-forest ${isWeb ? "pt-10 tablet:pt-[60px] desktop:pt-20" : "pt-20"}`}>
      <section data-name="Project" className="flex w-full flex-col items-start gap-10 px-5 pb-10 tablet:px-[60px]">
        {/* Title + meta */}
        <div className="flex w-full flex-col items-center gap-10 overflow-hidden">
          <div className="flex w-full flex-col items-start gap-1 overflow-hidden">
            <h1 className="m-0 w-full whitespace-pre-wrap break-words text-left font-glacial text-[40px] font-normal uppercase leading-10 tracking-[-2px] text-white tablet:text-5xl tablet:leading-[64px] desktop:text-[64px]">
              <TextReveal text={p.title} y={50} trigger="mount" />
            </h1>
          </div>
          <div className="flex w-full flex-col items-center gap-10 tablet:h-[59px] tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-0">
            <div className={`flex w-full items-center gap-x-6 gap-y-10 overflow-hidden tablet:flex-1 desktop:w-min desktop:flex-none desktop:flex-nowrap desktop:gap-12 ${isWeb ? "flex-nowrap" : "flex-wrap"}`}>
              <Meta label={l.category} value={p.category} />
              <Meta label={l.industry} value={p.industry} />
              <Meta label={l.year} value={p.year} />
            </div>
            {p.link ? (
              <Appear as="a" href={p.link} target="_blank" rel="noopener" from={{ x: 150 }} transition={{ ...SPRING, delay: 0.25 }}
                className={`flex w-min shrink-0 items-center justify-center gap-4 bg-lime no-underline ${isWeb ? "h-10 rounded-3xl px-6 tablet:h-12 tablet:px-4" : "h-10 rounded-[40px] px-6 tablet:h-full"}`}>
                <span className="whitespace-pre font-sans text-xl font-semibold leading-6 tracking-[-0.5px] text-forest select-none">
                  {isWeb ? l.viewWebsite : l.viewInstagram}
                </span>
                {isWeb ? (
                  <ArrowBackIcon className="size-[26px] rotate-[135deg] text-forest tablet:size-6" />
                ) : (
                  <InstagramIcon className="h-[27px] w-[22px] text-forest" />
                )}
              </Appear>
            ) : null}
          </div>
        </div>

        {s === "branding" ? (
          <>
            {p.overview ? <Overview value={p.overview} label={l.overview} /> : null}
            <Banner p={p} className="h-[480px] w-full rounded-[37px]" />
          </>
        ) : (
          <>
            <Banner p={p} className={`w-full rounded-2xl ${isWeb ? "h-[35vh] desktop:h-[60vh]" : "h-[60vh]"}`} />
            {p.overview ? <Overview value={p.overview} label={l.overview} /> : null}
          </>
        )}

        {/* Goals + challenges */}
        <div className={`flex w-full items-start desktop:flex-row desktop:justify-center ${s === "digital-marketing" ? "flex-row gap-5 tablet:gap-12" : "flex-col gap-10 tablet:gap-12"}`}>
          {([[l.goals, p.goals], [l.challenges, p.challenges]] as const).map(([label, value]) => (
            <div key={label} className={`flex flex-col items-start gap-4 desktop:w-px desktop:flex-1 ${s === "digital-marketing" ? "w-px flex-1" : "w-full"}`}>
              <p className={LABEL}>{label}</p>
              <div className="w-full whitespace-pre-wrap break-words"><RichText value={value} classes={RT} /></div>
            </div>
          ))}
        </div>

        {s === "branding" && p.gallery.length ? (
          <div className="flex w-full flex-col items-start gap-4 overflow-hidden">
            <p className={LABEL}>{l.collateral}</p>
            <div className="flex w-full flex-col items-center gap-8 tablet:grid tablet:grid-cols-2 tablet:auto-rows-[200px]">
              {p.gallery.map((img, i) => (
                <Appear key={i} from={{ scale: 0.5, opacity: 0 }} transition={SPRING} trigger="inView"
                  className="relative h-[350px] w-full overflow-hidden rounded-2xl tablet:row-span-3 tablet:h-full">
                  {i === 0 ? (
                    // The Framer template fills "Image 1" as a tiled background (400px, centred), not a cover image.
                    <div role="img" aria-label={img.alt ?? ""} className="absolute inset-0 bg-center bg-repeat"
                      style={{ backgroundImage: `url(${media(img.src)})`, backgroundSize: "400px auto" }} />
                  ) : (
                    <Img img={img} sizes="(min-width: 810px) 50vw, 100vw" />
                  )}
                </Appear>
              ))}
            </div>
          </div>
        ) : null}

        {s === "digital-marketing" && p.gallery.length ? (
          <div className="flex w-full flex-col items-center gap-10 overflow-hidden">
            <p className={`${LABEL} self-start`}>{l.results}</p>
          </div>
        ) : null}

        {s === "media-production" && p.videos.length ? (
          <>
            <div className="flex w-full flex-col items-start gap-4 overflow-hidden">
              <p className={LABEL}>{l.reels}</p>
            </div>
            {[p.videos.slice(0, 3), p.videos.slice(3, 6)].filter((r) => r.length).map((row, ri) => (
              <div key={ri} className="flex w-full flex-col items-center gap-10 overflow-hidden tablet:gap-6 desktop:flex-row">
                {row.map((v) => (
                  <div key={v} className="relative w-full desktop:w-px desktop:flex-1">
                    <InViewVideo src={media(v)} className="block size-full rounded-2xl object-cover" />
                  </div>
                ))}
              </div>
            ))}
          </>
        ) : null}

        {isWeb && p.designSystem ? (
          <Appear from={{ scale: 0.5 }} transition={SPRING} trigger="inView"
            className="relative h-[26vh] w-full overflow-hidden rounded-2xl tablet:h-[35vh] desktop:h-[80vh]">
            <Img img={p.designSystem} />
          </Appear>
        ) : null}
      </section>

      {s === "digital-marketing" && p.gallery.length ? (
        <section data-name="Templates" className="flex w-full flex-col items-center gap-10 px-5 pb-[60px] pt-[60px] tablet:px-10 tablet:pt-0 desktop:px-[60px]">
          {[p.gallery.slice(0, 2), p.gallery.slice(2, 4)].filter((r) => r.length).map((row, ri) => (
            <div key={ri} className="flex w-full flex-col items-center gap-[60px] tablet:flex-row tablet:gap-[30px]">
              {row.map((img, i) => (
                <div key={i} className={`flex w-full flex-col items-center justify-center overflow-hidden rounded-[10px] bg-white tablet:aspect-[1.5] tablet:h-auto tablet:w-px tablet:flex-1 ${ri === 1 && i === 0 ? "h-[600px]" : "aspect-[1.5]"}`}>
                  {/* Live phone: the third slot is a 600px-tall card */}
                  <div className={`relative w-full flex-1 overflow-hidden ${ri + i > 0 ? "rounded-[20px]" : ""}`}>
                    <Img img={img} className="!object-contain" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {s === "media-production" && p.gallery.length ? (
        <section data-name="Images" className="flex w-full flex-col items-start gap-8 overflow-hidden bg-forest px-5 py-10 tablet:p-[60px]">
          <p className={LABEL}>{l.images}</p>
          {/* Live: two tickers — images 10→6 scrolling left, images 1→5 scrolling right */}
          <div className="h-[400px] w-full">
            <Ticker images={p.gallery.slice(5).reverse()} />
          </div>
          <div className="h-[400px] w-full">
            <Ticker images={p.gallery.slice(0, 5)} reverse />
          </div>
        </section>
      ) : null}
    </main>
  );
}
