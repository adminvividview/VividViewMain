import { media } from "@/lib/media";

// TODO(CMS): long-form SEO copy, kept verbatim from the live page.
const KW = <strong>digital marketing services in Hyderabad</strong>;

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="w-full font-display text-[32px] font-semibold capitalize leading-[32px] tracking-[-1px] text-lime">
    {children}
  </h2>
);

const Copy = ({ children, balance = true }: { children: React.ReactNode; balance?: boolean }) => (
  <div
    className={`flex w-full flex-col font-display text-base font-medium leading-[1.4] text-white [&_strong]:font-bold ${balance ? "[text-wrap:balance]" : ""}`}
  >
    {children}
  </div>
);

const Section = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex w-[960px] max-w-full flex-col items-start gap-5 ${className}`}>{children}</div>
);

export function DigitalMarketingHyderabad() {
  return (
    <main className="flex flex-col items-center bg-forest">
      <div className="flex w-[960px] max-w-full flex-col items-center gap-5 pb-[30px] pt-20">
        <h1 className="text-center font-glacial text-[24px] font-bold uppercase leading-[27px] tracking-[-0.84px] text-lime tablet:text-[53px] tablet:leading-[53px] tablet:tracking-[-1.66px] desktop:text-[64px] desktop:leading-[64px] desktop:tracking-[-2px]">
          Digital Marketing Services <br />
          in Hyderabad
        </h1>
      </div>

      <Section className="px-5 pb-[33px] desktop:px-0">
        <Copy balance={false}>
          <p>
            The digital landscape in Hyderabad is dynamic and fiercely competitive. For your business to not just
            survive but thrive, you need a marketing partner who understands both the global shifts in technology and
            the pulse of the local Telangana market. Welcome to The Vivid View, a leading branding and digital
            marketing agency based right here in Durgam Cheruvu. We don&apos;t just execute campaigns; we build
            long-term, sustainable growth strategies centred on the core principles of EEAT: Experience, Expertise,
            Authoritativeness, and Trustworthiness.
          </p>
        </Copy>
        <Copy>
          <p>
            When considering {KW}, your choice should be an investment, not an expense. Our focus is on delivering
            measurable results that translate directly into increased visibility, qualified leads, and higher revenue
            for your organisation.
          </p>
        </Copy>
      </Section>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media("images/pvrvT5bAiftcnzZCB7Wxstdc5t8.jpg")}
        alt=""
        className="aspect-[1.2302] w-[360px] rounded-[30px] object-cover tablet:w-[770px] desktop:w-[946px]"
      />

      <Section className="px-5 pb-[33px] pt-[30px] desktop:px-0">
        <H2>Experience and Proven Expertise</H2>
        <Copy>
          <p>
            Our foundation is built on years of focused <strong>experience</strong> navigating the intricacies of the
            online world. We have successfully partnered with businesses across various sectors, from local startups
            in Hi-Tech City to established enterprises across the state. This deep, practical knowledge allows us to
            craft campaigns that resonate with the target audience, unique to this metro area.
            <br />
            <br />
            We offer comprehensive {KW}, covering the full spectrum of modern marketing disciplines. Our{" "}
            <strong>expertise</strong> lies in creating custom solutions, not cookie-cutter campaigns. This includes:
          </p>
        </Copy>
        <Copy>
          <p>
            <strong>Search Engine Optimisation (SEO):</strong> Dominating SERPs for local and regional keywords.
          </p>
          <ul className="list-disc pl-6">
            <li>
              <strong>Social Media Marketing (SMM):</strong> Building engaging communities and driving conversions on
              platforms like Instagram and LinkedIn.
            </li>
            <li>
              <strong>Pay-Per-Click (PPC) Advertising:</strong> Maximising ROI through tightly managed Google Ads and
              social media ad campaigns.
            </li>
            <li>
              <strong>Content Marketing:</strong> Developing high-value content that establishes your brand as an
              industry leader.
            </li>
          </ul>
          <p>
            This blend of technical skill and local market insight is why businesses trust our suite of {KW} to scale
            their reach and secure their market position.
          </p>
        </Copy>
      </Section>

      <Section className="pb-5 pl-4 pr-5 desktop:px-0">
        <H2>Authoritativeness in the Local Market</H2>
        <Copy>
          <p>
            To be truly effective, a digital agency must demonstrate <strong>authoritativeness,</strong> a recognised
            status as a reliable source of information and expertise. The Vivid View achieves this through transparent
            reporting, consistent, successful case studies, and thought leadership. We don’t hide behind complex
            jargon; we educate our clients by providing clear, actionable insights derived from data.
          </p>
          <p>
            Our commitment to ethical, white-hat marketing practices establishes us as a credible figure in the
            regional digital space. We are proud to be the agency that local entrepreneurs look to for guidance. When
            you need credible {KW}, you need a team with proven methodologies and a reputation for excellence. We are
            dedicated to ensuring your brand is not only seen but is also respected as a voice of authority in your
            niche.
            <br />
            We offer comprehensive {KW}, covering the full spectrum of modern marketing disciplines. Our{" "}
            <strong>expertise</strong> lies in creating custom solutions, not cookie-cutter campaigns. This includes:
          </p>
        </Copy>
        <H2>Trustworthiness and Transparent Results</H2>
        <Copy balance={false}>
          <p>
            <strong>Trustworthiness</strong> is the bedrock of any successful long-term partnership. We understand that
            transparency is paramount, which is why we provide our clients with real-time access to campaign
            performance metrics. Our reporting is clear, concise, and focused on the metrics that genuinely matter to
            your bottom line, Return on Investment (ROI).
          </p>
          <p>
            Our core focus is client success, and we back our strategies with dedicated support and accountability. We
            ensure that every rupee spent on our {KW} yields a tangible, measurable return that far exceeds the initial
            investment. We don&apos;t just aim for good results; we aim for spectacular ones, turning your digital
            marketing budget into a powerful engine for business growth.
          </p>
        </Copy>
        <H2>Partner with the Digital Leaders in Hyderabad.</H2>
        <Copy>
          <p>
            Choosing the right partner is critical. Choose a team that operates locally, thinks strategically, and
            executes flawlessly. We are committed to making your business the next success story with our dedicated,
            local digital marketing services in Hyderabad.
          </p>
        </Copy>
      </Section>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media("images/kKbEuu7tj2bW0bUADQQt4Mo0BBA.jpg")}
        alt=""
        className="aspect-[1.5174] w-[359px] rounded-[30px] object-cover tablet:w-[768px] desktop:w-[977px]"
      />

      <Section className="px-5 pb-[59px] pt-[30px] tablet:pb-[33px] desktop:px-0">
        <H2>SEARCH ENGINE OPTIMIZATION</H2>
        <Copy>
          <p>
            Looking to boost your online visibility and drive more traffic to your website? Our search engine
            optimisation SEO services are designed to help you achieve just that. With a team of experienced SEO
            specialists, we offer comprehensive solutions tailored to your specific business needs and objectives.
            From comprehensive solutions tailored to your specific business needs and objectives. From keyword
            research and on-page optimisation to link building and content creation, we&apos;ll work closely with you
            to develop and implement a customised SEO strategy that drives results. Whether you’re developing and
            implementing a customised SEO strategy that drives results. Whether you’re a small business or a large
            enterprise, we have the expertise to help you improve your search engine rankings and grow your online
            presence.
          </p>
        </Copy>
      </Section>
    </main>
  );
}
