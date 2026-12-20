/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Appear } from "@/components/motion/Appear";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { blogDate, type Blog } from "@/content/blogs";
import { getPosts } from "@/lib/cms";
import { media } from "@/lib/media";

const meta = "font-display text-[16px] font-medium leading-[1.4] text-white";

function Meta({ b }: { b: Blog }) {
  return (
    <div className="flex w-full items-center justify-between">
      <h5 className={meta}>{b.author}</h5>
      <h5 className={meta}>{blogDate(b.date)}</h5>
    </div>
  );
}

function Img({ b, className }: { b: Blog; className: string }) {
  return b.image ? <img src={media(b.image.src)} alt={b.title} className={`rounded-lg object-cover ${className}`} /> : <div className={`rounded-lg bg-lime/20 ${className}`} />;
}

function MainCard({ b }: { b: Blog }) {
  return (
    <div className="w-full rounded-2xl bg-[rgba(202,227,102,0.14)] desktop:h-[800px] desktop:w-[680px] desktop:shrink-0">
      <Link href={`/blogs/${b.slug}`} className="flex h-full w-full flex-col gap-2.5 p-5 tablet:p-8">
        <Img b={b} className="aspect-[295/270] w-full tablet:aspect-[651/264] desktop:aspect-[616/432]" />
        <h1 className="font-display text-[40px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[48px]">{b.title}</h1>
        <p className="font-display text-[16px] font-medium leading-5 text-white tablet:text-[19px] tablet:leading-6 desktop:text-[20px]">{b.description}</p>
        <div className="pt-[42px] desktop:pt-[52px]"><Meta b={b} /></div>
      </Link>
    </div>
  );
}

function FeaturedCard({ b }: { b: Blog }) {
  return (
    <Link href={`/blogs/${b.slug}`} className="flex h-[440px] w-full flex-col gap-6 p-0 tablet:h-auto tablet:flex-row tablet:p-5 desktop:gap-[25px]">
      <Img b={b} className="aspect-[335/233] w-full tablet:aspect-[326/200] tablet:w-[326px] tablet:shrink-0 desktop:aspect-[308/191] desktop:w-[308px]" />
      <div className="flex flex-1 flex-col tablet:h-[200px] tablet:overflow-hidden desktop:h-auto desktop:min-h-[191px] desktop:justify-between desktop:gap-4">
        <h4 className="font-display text-2xl font-semibold capitalize leading-8 tracking-[-1px] text-lime tablet:font-glacial tablet:text-[32px] tablet:font-normal tablet:uppercase tablet:leading-[40px] tablet:tracking-[-2px] desktop:text-[26px]">{b.title}</h4>
        <Meta b={b} />
      </div>
    </Link>
  );
}

function LatestCard({ b, i }: { b: Blog; i: number }) {
  return (
    // Phone and tablet list only the first six (as live); desktop lists all.
    <Link href={`/blogs/${b.slug}`} className={`w-full flex-col gap-6 overflow-hidden p-0 tablet:h-[366px] tablet:p-5 desktop:h-auto ${i < 6 ? "flex" : "hidden desktop:flex"}`}>
      <Img b={b} className="aspect-[335/233] w-full tablet:aspect-[298/200] desktop:aspect-[400/260]" />
      <div className="flex flex-1 flex-col desktop:justify-between desktop:gap-2.5">
        <h3 className="font-display text-2xl font-semibold capitalize leading-8 tracking-[-1px] text-lime tablet:text-[26px] tablet:font-bold tablet:uppercase tablet:leading-[1.4] tablet:tracking-[-1px]">{b.title}</h3>
        <Meta b={b} />
      </div>
    </Link>
  );
}

const sectionTitle = "font-display text-[40px] font-bold uppercase leading-none tracking-[-1px] text-lime tablet:text-[48px]";

export async function BlogsIndex() {
  const posts = await getPosts();
  const main = posts.find((b) => b.filter === "main");
  const featured = posts.filter((b) => b.filter === "f");
  const latest = posts.filter((b) => b.filter === "a");

  return (
    <main className="w-full bg-forest px-5 pb-20 pt-20 tablet:px-10 desktop:px-[60px]">
      {/* intro + newsletter */}
      <div className="flex w-full flex-col gap-4 desktop:gap-8">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start desktop:items-center">
          <h1 className="font-glacial text-[64px] uppercase leading-none tracking-[-2px] text-lime">Marketing</h1>
          <p className="font-display text-base font-medium leading-5 max-tablet:tracking-[-0.5px] text-white tablet:w-[343px] tablet:text-[19px] tablet:leading-[48px] desktop:w-auto desktop:text-[32px]">Insights, Ideas and inspiration for modern marketers</p>
        </div>
        <div className="flex flex-col gap-[30px] tablet:flex-row tablet:items-center desktop:justify-between desktop:gap-2.5">
          <p className="font-display text-base font-medium leading-5 max-tablet:tracking-[-0.5px] max-tablet:text-justify text-white tablet:w-[285px] tablet:text-justify tablet:shrink-0 tablet:text-[19px] tablet:leading-6 desktop:w-[991px] desktop:text-left desktop:text-[20px]">
            Subscribe to Masters in Marketing — HubSpot&apos;s weekly newsletter delivering top strategies and trends for marketers who want better results.
          </p>
          <Appear from={{ y: 150 }} transition={{ stiffness: 600, damping: 100, delay: 0.2 }} className="w-full tablet:w-[360px] desktop:w-[400px]">
            {/* TODO(CMS): wire to the newsletter provider (same as the footer form). */}
            <form className="flex w-full items-start gap-5">
              <input type="email" required name="email" placeholder="your@email.com" aria-label="Email" className="h-10 min-w-0 flex-1 rounded-lg bg-sun/27 px-3 font-sans text-sm text-white outline-none placeholder:text-white/80" />
              <button type="submit" className="h-10 w-[95px] cursor-pointer rounded-lg bg-sun font-sans text-sm font-semibold text-forest">Subscribe</button>
            </form>
          </Appear>
        </div>
      </div>

      {/* main + featured */}
      <div className="mt-[100px] flex w-full flex-col gap-[62px] tablet:mt-10 tablet:gap-[82px] desktop:mt-14 desktop:flex-row desktop:gap-10">
        {main && <MainCard b={main} />}
        <div className="flex w-full flex-col desktop:h-[800px] desktop:flex-1">
          <h1 className={`${sectionTitle} mb-5 desktop:ml-0`}>featured&nbsp; Articles</h1>
          <div className="flex flex-col gap-5">
            {featured.map((b) => <FeaturedCard key={b.id} b={b} />)}
          </div>
        </div>
      </div>

      {/* latest */}
      <h1 className={`${sectionTitle} mt-20`}>Latest&nbsp; Articles</h1>
      <div className="mt-5 grid w-full grid-cols-1 gap-x-10 gap-y-10 tablet:mt-10 tablet:grid-cols-2 desktop:grid-cols-3">
        {latest.map((b, i) => <LatestCard key={b.id} b={b} i={i} />)}
      </div>
      <WhatsAppButton />
    </main>
  );
}
