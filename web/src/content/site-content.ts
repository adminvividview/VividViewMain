import type { RichText } from "./projects";

/**
 * Original wording and media of every fixed page. This one structure drives three things:
 *  - the CMS forms (src/cms/globals.ts builds the fields from it),
 *  - the first import (scripts/import-framer.ts fills the CMS with it),
 *  - the fallback when the site runs without a database.
 * Day to day, edit content at /admin, not here.
 */
export type Img = { src: string; alt?: string; width?: number; height?: number };

const pic = (file: string, alt = ""): Img | null => ({ src: `images/${file}`, alt });
const vid = (file: string): Img | null => ({ src: `videos/${file}`, alt: "" });
const none = null as Img | null;

/** Tiny HTML (p, ul, li, strong, br) → the compact rich text used by components/RichText.tsx. */
function rich(html: string): RichText {
  type El = [4, string, null, ...unknown[]];
  const root: unknown[] = [1];
  const stack: unknown[][] = [root];
  for (const token of html.trim().match(/<[^>]+>|[^<]+/g) ?? []) {
    const top = stack[stack.length - 1];
    if (token.startsWith("</")) stack.pop();
    else if (token === "<br>") top.push([4, "br", null]);
    else if (token.startsWith("<")) {
      const el: El = [4, token.slice(1, -1), null];
      top.push(el);
      stack.push(el);
    } else if (stack.length > 1) top.push([5, token]);
  }
  return root;
}

type Tab = { label: string; filter: string; tabletPosition: number | null; phonePosition: number | null };
const tab = (label: string, filter = label, tabletPosition: number | null = null, phonePosition: number | null = null): Tab => ({ label, filter, tabletPosition, phonePosition });

const IN_HOUSE_1 = "Setting up the video equipment\nShooting video";
const IN_HOUSE_2 = "Recording voiceovers\nCapturing B-roll (extra footage used as supplemental oralternative to your story)";
const KW = "<strong>digital marketing services in Hyderabad</strong>";

export const CONTENT = {
  settings: {
    logo: pic("2gAAyVbI2Y7gBWNO6ztH91fY2w.png", "Vivid View"),
    email: "contact@thevividview.in",
    phone: "+91 90002 19712",
    whatsapp: "919000219712",
    address: "1st Floor, Galton Centre, Vittal Rao Nagar, HITEC City,\nHyderabad, Telangana 500081",
    mapsUrl: "https://maps.app.goo.gl/dDe7CKuKDiWVDAon6",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.549024674291!2d78.40010671194726!3d17.433417101406075!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb91195939d959%3A0xbf9e1f50eeed7caa!2sThe%20Vivid%20View!5e0!3m2!1sen!2sae!4v1725265624813!5m2!1sen!2sae",
    instagram: "https://instagram.com/thevividview.in",
    facebook: "https://facebook.com/thevividview.in",
    linkedin: "https://in.linkedin.com/company/thevividview",
    menu: [
      { label: "our work", link: "/our-work", icon: "work", barOnly: false },
      { label: "who are we ?", link: "/who-are-we", icon: "people", barOnly: false },
      { label: "our services", link: "/our-services", icon: "services", barOnly: false },
      { label: "Blogs", link: "/blogs", icon: "blogs", barOnly: true },
      { label: "let's talk", link: "/lets-talk", icon: "talk", barOnly: false },
    ],
    followLabel: "Follow Us",
    footerLine1: "Let's Create",
    footerLine2: "together",
    ctaLabel: "Hire Us",
    ctaLink: "/lets-talk",
    newsletterText: "Subscribe to Vivid marketers - Making your business more Vivid",
    newsletterButton: "Subscribe",
    newsletterThanks: "Subscribed!",
    blogsLabel: "Blogs",
    copyright: "© 2026 TheVividView.in",
    cultureTitle: "Our culture",
    notFoundTitle: "Page not found",
    notFoundText: "This page has moved or never existed. Let's get you back to something vivid.",
    notFoundButton: "Back to home",
  },

  home: {
    topWords: "WE Are",
    bottomWords: "Vivid view",
    headline: { src: "/svg/all-in-one-creative-agency.svg", alt: "An all in-one creative agency" } as Img | null,
    video: vid("iPSR5FDJO0IzPKY4G7GPn58E.mp4"),
    videoPhone: vid("VxMROrkIDbnB5eOvIhAudbQFEw.mp4"),
  },

  "our-work": {
    title: "Our Work",
    counter: 100,
    counterText: "Projects and Counting",
    intro: "Every project at Vivid View is custom-crafted to fit your unique\nbrand vision. Tailored strategies, designs, and solutions\nensure your story stands out and delivers impactful results.",
    completedText: "Projects Completed",
    branding: {
      cardTitle: "Branding", title: "branding", count: "50+", cover: pic("D8vmMsUqVVQZaU1Fc61WevkGJY.jpg", "Branding"),
      tabs: [
        tab("All", "", 0, 0), tab("Real Estate", "Real Estate", 2, 2), tab("Fashion", "Fashion", 3, 4), tab("Gems & Jewellery", "Jewellery", 5, 3),
        tab("Food & Beverages", "Food & Beverages", 1, 1), tab("Hospitality", "Hospitality", 4, 5), tab("Education", "Education", 6, 6),
      ],
    },
    digitalMarketing: {
      cardTitle: "Digital marketing", title: "Digital marketing", count: "10", cover: pic("YqEmsdhB1SKEXTHdumRyfktBCU.jpg", "Digital marketing"),
      tabs: [
        tab("All", "", null, 6), tab("Overseas Education", "Overseas Education", null, 4), tab("Interior Design", "Interior Design", null, 3),
        tab("Staffing Consulting", "Staffing", null, 5), tab("Fashion", "Fashion", null, 2), tab("Food & Beverages", "Food & Beverages", null, 1),
      ],
    },
    mediaProduction: {
      cardTitle: "media production", title: "Media Production", count: "11", cover: pic("Ggmq5WTKdtIWcenT1JMYlu271FE.jpg", "media production"),
      tabs: [tab("All", ""), tab("Fashion"), tab("Food & Beverages"), tab("Interior Design")],
    },
    websiteDevelopment: {
      cardTitle: "web development", title: "Website Development", count: "5", cover: pic("vMIFidZr0mrgbVBQhplrKBcqMuM.jpg", "web development"),
      tabs: [tab("All", ""), tab("Real Estate"), tab("FMCG"), tab("Interior Design"), tab("Pharmaceutical"), tab("Packaged Food")],
    },
    labels: {
      category: "Category", industry: "industry", year: "year", overview: "Overview", goals: "GoALS", challenges: "CHALLENGES",
      collateral: "Brand COLLATERAL", results: "RESULTs", reels: "Reels", images: "Images", viewWebsite: "View Live Website", viewInstagram: "view instagram",
    },
  },

  services: {
    title: "Our Services",
    intro: "Yes, we ✎ design brands, make ❊ websites, and ☞ build digital products, but really we do so much more.",
    image: pic("pxtSKBOHFdgQkLyGghujzTQdHw.png"),
    imagePhone: pic("YDkxrlh0DWlZF54vRDCTLaTEeCQ.jpg"),
    listTitle: "Typical project includes",
    services: [
      {
        title: "branding", colours: "ink-lime", video: vid("0RCv1DtN5u7uTQSXNlx7PTqB5Y.mp4"),
        points: "Logo design\nBrand guidelines\nPackaging design\nBrand strategy\nVisual identity\nBrand positioning",
        text: "We craft distinctive brand identities that make businesses stand out and build recognition and trust with your audience.",
      },
      {
        title: "digital marketing", colours: "crimson-sun", video: vid("xbzg7mqPVKETluj1Bg6Kp7atyg.mp4"),
        points: "Social media marketing\nConversion rate optimization\nContent marketing strategy\nPay-per-click advertising\nInfluencer marketing\nAnalytics and performance tracking",
        text: "Our digital marketing strategies include social media marketing, PPC campaigns, and email marketing, tailored to meet your goals and connect you with the right audience.",
      },
      {
        title: "E-Commerce solutions", colours: "sun-crimson", video: vid("PXLGyKXLQhhZAAnNjQtkSuYpY.mp4"),
        points: "Lead Generation\nConversion\nSales Growth\nBrand strategy\nSEO\nVisual Content Creation",
        text: "Our e-commerce solutions drive leads, optimize conversions, and boost sales with expert SEO and engaging content for lasting results.",
      },
      {
        title: "media production", colours: "lime-forest", video: vid("ODj4uhDL1NDXY6xiV4ya9N75Y.mp4"),
        points: "Social Media Reels\nInfluencer Collaborations\nPhotography\nVideo Editing\nSpecial Effects (VFX, CGI, Green Screen)\nAds",
        text: "Our media team creates captivating visuals, from dynamic videos with seamless edits to high-quality imagery that enhances brand storytelling. We bring ideas to life with lasting impact.",
      },
      {
        title: "Graphic design", colours: "ink-lime", video: vid("hFgzHMnApNfj4OKun4yS2o4DI.mp4"),
        points: "Logo design\nMarketing materials\nPackaging design\nWeb UI assets\nCustom illustrations\nSocial media graphics",
        text: "Our team creates eye-catching visuals that reflect your brand, designing everything from logos and brochures to social media graphics and packaging.",
      },
      {
        title: "web and app development", colours: "forest-lime", video: vid("xZ89SaGHfjUlmmAZeRqgH1DEXo.mp4"),
        points: "Custom Design\nUI/UX Optimization\nCMS Integration\nBackend Integration\nMaintenance\nDomain management",
        text: "We provide all-inclusive app and website creation, inclusive of tailored designs, adaptable lay-outs, and UI/UX enhancement. From consolidating backend to app store roll-outs and continual upkeep, we guarantee unhindered operation on all interfaces.",
      },
      {
        title: "search engine optimization (SEO)", colours: "crimson-lime", video: vid("usMeU7O1k4xNXbZ0kkbfnYbrAuo.mp4"),
        points: "On-page SEO\nOff-page SEO\nTechnical SEO\nKeyword research\nPerformance reports\nLocal SEO optimization",
        text: "Our SEO services enhance your website’s visibility on search engines through on-page and off-page optimization, keyword research, and content creation.",
      },
    ],
  },

  studios: {
    title: "vivid view studios",
    video: none,
    vimeoId: "906406138",
    aboutLine1: "what we do at",
    aboutLine2: "vivid view studios",
    aboutText:
      "Vivid Studios is your go-to creative agency for all your multimedia production needs. From commercial ads to social media reels and theatrical ads, we bring your vision to life with stunning visuals and compelling storytelling.",
    aboutImage: pic("5yiIjIRUT66Ak3uBDgfq2eMu4A.jpg", "Vivid Studios shoot"),
    showcase: {
      title: "everything we do is in-house",
      text: "from pre-production to post-production we got you covered in all segments",
      background: pic("rQFyBe2Wb482yX4xEp9C0TtVng.png"),
      phases: [
        {
          title: "PRe-production", image: pic("qEhItjcA4xxVMRCWd39sNbi34fE.png"),
          list1: "Meetings with the client and the team\nVideo strategy\nCreative concept\nStory building",
          list2: "Script creation\nCasting\nVideo crew and equipment needs\nLocation scouting",
        },
        { title: "Production", image: pic("1qUIRGRzfQVQDZ6EbAJpruohok.png"), list1: "• Setting up the video\n• equipment\nShooting video", list2: IN_HOUSE_2 },
        { title: "Post -Production", image: pic("BLQ4viJtyxlNPkWeNfcrUoSlmg.png"), list1: IN_HOUSE_1, list2: IN_HOUSE_2 },
      ],
      resultsTitle: "Results",
      resultsImage: pic("Y26LZKGxy00x4NOolb7NIvORIE.jpg"),
    },
    typesTitle: "Type of projects we handle",
    typesText: "a mini para on what type of ads we do blah blahblahblahblahblahblahblahblahblahblahblahblahblah",
    types: [1, 2, 3, 4, 5, 6].map((n) => ({ label: `AD type ${n}` })),
    lead: {
      heading: "The brain and heart behind vivid view studios",
      name: "rupesh poshetwar",
      role: "CEO of VIVID STUDIOS",
      text: "1-3 lines about rupesh asdasd asdasdasdasd",
      photo: pic("pAjZO6AC0DFGlgrIBFRuE6vLLnE.jpg", "Rupesh Poshetwar"),
    },
    teamTitle: "Meet the team behind vivd studios",
    team: [
      { name: "Ravi", role: "Director, Script Writer & Line Producer", photo: pic("ock2UN7PMAAp08QYGcKtJtPF3M.jpg", "Ravi") },
      { name: "SRIKANTH", role: "Director of Photography", photo: pic("9ZTRdlqjVFNWV81fFv65GfBGsM.jpg", "SRIKANTH") },
      { name: "RAHUL", role: "Director of Photography", photo: pic("6wOgj4YxcEQO6N0iQGBf8IyEY0U.jpg", "RAHUL") },
      { name: "Nani", role: "Script Writer & Lead Editor", photo: pic("ccFih9YjrYFgOTSZ2PFjIWFIpM.jpg", "Nani") },
      { name: "Pavan", role: "VIDEO EDITOR", photo: pic("IvFYXbmtxZ4hC7ayoe5H7jpyg6Q.jpg", "Pavan") },
      { name: "deepika", role: "PHOTOGRAPHER", photo: pic("APN6HnfYXTSgndJQSwnAZzNNkOM.jpg", "deepika") },
      { name: "harshika", role: "SHOOT STYLIST", photo: pic("4BK9JEaXjSuu7IpOI5yav6PFNU.jpg", "harshika") },
      { name: "sumegha", role: "SHOOT STYLIST", photo: pic("pL718eUqvdYDgaboZUZlkO3Gx8.jpg", "sumegha") },
    ],
    btsTitle: "Title for BTS",
    btsMedia: pic("5ILRvlYXf72kHSVHqpa3snGzjU.jpg"),
    workTitle: "Our best work",
    work: [1, 2, 3].map((n) => ({ title: `Project ${n}`, image: none, link: "" })),
    workButton: "View more work",
    workLink: "/media-production",
  },

  who: {
    title: "who are we ?",
    photoSets: [
      { photos: [pic("JBzQnqdTH95C3H4Q5kFwALTPydU.jpg"), pic("ock2UN7PMAAp08QYGcKtJtPF3M.jpg"), pic("vFhEMMtUt9DqRSN7Kxvvp1qRU.jpg"), pic("bG0BdL0ME5KKFjFVRQYipesc.jpg")], speed: 500 },
      { photos: [pic("sKVegzzSkzjTuEMUKfT7jo5rQ.jpg"), pic("sebsJLdNQURCgEM0s267RFrflM.jpg"), pic("Dk6u99olG9qo6RhIM1oR23T8qY.jpg")], speed: 400 },
      { photos: [pic("l7tHojlOprsnDPk1eCgsp65vLGU.jpg"), pic("J0aQwmXfxveJmSgmU8IVYEk7waY.jpg"), pic("iwoVKLji89x81TrclsfJb3z1HZg.jpg")], speed: 700 },
      { photos: [pic("UBdWmjfD9RBxAua2KuExSnZgnE.jpg"), pic("FP1mUp4uuaLXd2AohwXbEAwwbVk.jpg"), pic("9ZTRdlqjVFNWV81fFv65GfBGsM.jpg")], speed: 500 },
    ],
    storyTitle: "Our Story",
    storyImage: pic("Ur9C6mk526gV5eC3bTVzhVuLymU.png"),
    storyImagePhone: pic("XEobYtC5OkI88p3CzAj1KMBn8.png"),
    storyText1:
      "The Vivid View is an independent, full-service creative agency that helps brands find their voice and own their space. Because the internet is loud, attention spans are short, and the last thing you want is to blend in. You deserve to be vivid. And that's exactly what we do best.",
    storyText2:
      "We do branding, media production, graphic design, website design, and social media management. Basically, everything you need to turn an idea into something real. So when people see your brand, they don't just scroll past. They stop. They stay. They remember.",
    creatorsTitle: "the Creators of Vivid view",
    creatorsPhoto: pic("cuwcjd9ERi3NqUHjRtF8HuFz9Y.jpg", "Rupesh and Ritesh Poshetwar"),
    creatorLeft: { name: "rupesh poshetwar", role: "CEO of VIVID STUDIOS", photoPhone: pic("r34Wavilhy13ff8o1EbzzJpwm0.jpg", "Rupesh Poshetwar") },
    creatorRight: { name: "Ritesh poshetwar", role: "CEO of VIVID VIEW", photoPhone: pic("W1fIS9eWUWEkE4pO9iIvEwbdh1E.png", "Ritesh Poshetwar") },
    teamTitle: "Our Team",
    team: [
      { name: "Lasya", role: "Head of Brand Managers", media: pic("LF9swshT6LTsR2zZHLFKmbxbNY.jpg", "Lasya"), wide: false },
      { name: "jhanvi", role: "Head of Design", media: pic("UzvyC80moAQSboOxUiywvbpuHk.jpg", "jhanvi"), wide: false },
      { name: "CHAITANYA", role: "HR & ADMIN", media: pic("1XVwX1T3wLCHcjBAtuMRBEiopgY.jpg", "CHAITANYA"), wide: false },
      { name: "and 20+ more creative minds", role: "Other roles….", media: pic("h9m1QfG16S1KjVVtAoSeXv5KA.jpg", "and 20+ more creative minds"), wide: true },
      { name: "Rio", role: "Head of Chaos and charm", media: vid("HvmorNrIV1WtNVPyTNzwiDoU9wQ.mp4"), wide: true },
    ],
    industriesTitle: "Who we work with",
    industriesText: "We partner with businesses of all sizes, from startups to scaleups, to bring their visions to life with vibrant, impactful design.",
    industries: [
      { label: "Apparel & Clothing", icon: pic("FBJ3c6Ar3YmFvkI9LzqaDjjLdQ.svg") },
      { label: "Jewellery", icon: pic("QfHJEXWOh39p9tHQv4pVGMY1JBE.svg") },
      { label: "Food & Beverages", icon: pic("48SN8ZTZ5RmslXXa7w2rsosqR0.svg") },
      { label: "Health Care", icon: pic("0Bx5UMBoKJ1CPFZu5Ke3TFoV34.svg") },
      { label: "Schools", icon: pic("EPkxjL3IDrFAKot4ddJx7yzTa6g.svg") },
      { label: "Interior Design", icon: pic("pnX0IAqW0rOPZN6mCgGrvn6aIfQ.svg") },
      { label: "FMCG", icon: pic("YBg57t2yWLnrce4fVlneusSso.svg") },
      { label: "Furniture", icon: pic("XcAdhiThuWl0E70TvqAGuIIO6R4.svg") },
      { label: "Real Estate", icon: pic("R1uBVUjJVWBJxK7bsTgHwv0A5o.svg") },
      { label: "Cloud Kitchen", icon: pic("XkfwvNZqhARyMkV546TiJRcIk.svg") },
    ],
    clientsTitle: "we helped over 100+ clients",
    clientsImage: pic("6VibNn5qu8xGfMPid37m586Bw.png"),
  },

  "lets-talk": {
    title: "Let's Talk",
    intro:
      "Let's solve your business challenges together. Whether it's boosting your digital presence, driving sales, or fostering growth, our expert team is here to craft a strategy tailored to your needs.",
    form: {
      title: "Drop in your Details",
      name: { label: "Full Name", placeholder: "Jane Smith" },
      email: { label: "Email", placeholder: "jane@framer.com" },
      city: { label: "City, Country", placeholder: "Hyderabad,India" },
      phone: { label: "Phone no.", placeholder: "phone no." },
      company: { label: "Your company name", placeholder: "Company name" },
      budget: { label: "Budget", placeholder: "Select Budget" },
      services: { label: "Services your interested in", placeholder: "Social marketing etc.." },
      source: { label: "How you heard about us ?", placeholder: "Select…" },
      about: { label: "Tell us about your project", placeholder: "Project Description" },
      budgets: "₹ 40,000 - ₹ 60,000\n₹ 60,000 - ₹ 80,000\n₹ 80,000 - ₹ 1,00,000\n₹ 1,00,000 - ₹ 1,50,000\n₹ 1,50,000 and Up",
      sources: "Referal\nAds\nInstagram\nFacebook\nGoogle\nOther",
      button: "Submit",
      thanks: "Thank you!",
    },
  },

  "blog-page": {
    title: "Marketing",
    tagline: "Insights, Ideas and inspiration for modern marketers",
    newsletterText: "Subscribe to Masters in Marketing — HubSpot's weekly newsletter delivering top strategies and trends for marketers who want better results.",
    featuredTitle: "featured\u00a0 Articles",
    latestTitle: "Latest\u00a0 Articles",
    postNewsletterTitle: "Newsletter",
    postNewsletterText: "Subscribe to our newsletter",
    postNewsletterButton: "Submit",
  },

  "seo-landing": {
    titleLine1: "Digital Marketing Services",
    titleLine2: "in Hyderabad",
    sections: [
      {
        image: none,
        parts: [
          { heading: "", text: rich("<p>The digital landscape in Hyderabad is dynamic and fiercely competitive. For your business to not just survive but thrive, you need a marketing partner who understands both the global shifts in technology and the pulse of the local Telangana market. Welcome to The Vivid View, a leading branding and digital marketing agency based right here in Durgam Cheruvu. We don't just execute campaigns; we build long-term, sustainable growth strategies centred on the core principles of EEAT: Experience, Expertise, Authoritativeness, and Trustworthiness.</p>"), evenLines: false },
          { heading: "", text: rich(`<p>When considering ${KW}, your choice should be an investment, not an expense. Our focus is on delivering measurable results that translate directly into increased visibility, qualified leads, and higher revenue for your organisation.</p>`), evenLines: true },
        ],
      },
      {
        image: pic("pvrvT5bAiftcnzZCB7Wxstdc5t8.jpg"),
        parts: [
          { heading: "Experience and Proven Expertise", text: rich(`<p>Our foundation is built on years of focused <strong>experience</strong> navigating the intricacies of the online world. We have successfully partnered with businesses across various sectors, from local startups in Hi-Tech City to established enterprises across the state. This deep, practical knowledge allows us to craft campaigns that resonate with the target audience, unique to this metro area.<br><br>We offer comprehensive ${KW}, covering the full spectrum of modern marketing disciplines. Our <strong>expertise</strong> lies in creating custom solutions, not cookie-cutter campaigns. This includes:</p>`), evenLines: true },
          { heading: "", text: rich(`<p><strong>Search Engine Optimisation (SEO):</strong> Dominating SERPs for local and regional keywords.</p><ul><li><p><strong>Social Media Marketing (SMM):</strong> Building engaging communities and driving conversions on platforms like Instagram and LinkedIn.</p></li><li><p><strong>Pay-Per-Click (PPC) Advertising:</strong> Maximising ROI through tightly managed Google Ads and social media ad campaigns.</p></li><li><p><strong>Content Marketing:</strong> Developing high-value content that establishes your brand as an industry leader.</p></li></ul><p>This blend of technical skill and local market insight is why businesses trust our suite of ${KW} to scale their reach and secure their market position.</p>`), evenLines: true },
        ],
      },
      {
        image: none,
        parts: [
          { heading: "Authoritativeness in the Local Market", text: rich(`<p>To be truly effective, a digital agency must demonstrate <strong>authoritativeness,</strong> a recognised status as a reliable source of information and expertise. The Vivid View achieves this through transparent reporting, consistent, successful case studies, and thought leadership. We don’t hide behind complex jargon; we educate our clients by providing clear, actionable insights derived from data.</p><p>Our commitment to ethical, white-hat marketing practices establishes us as a credible figure in the regional digital space. We are proud to be the agency that local entrepreneurs look to for guidance. When you need credible ${KW}, you need a team with proven methodologies and a reputation for excellence. We are dedicated to ensuring your brand is not only seen but is also respected as a voice of authority in your niche.<br>We offer comprehensive ${KW}, covering the full spectrum of modern marketing disciplines. Our <strong>expertise</strong> lies in creating custom solutions, not cookie-cutter campaigns. This includes:</p>`), evenLines: true },
          { heading: "Trustworthiness and Transparent Results", text: rich(`<p><strong>Trustworthiness</strong> is the bedrock of any successful long-term partnership. We understand that transparency is paramount, which is why we provide our clients with real-time access to campaign performance metrics. Our reporting is clear, concise, and focused on the metrics that genuinely matter to your bottom line, Return on Investment (ROI).</p><p>Our core focus is client success, and we back our strategies with dedicated support and accountability. We ensure that every rupee spent on our ${KW} yields a tangible, measurable return that far exceeds the initial investment. We don't just aim for good results; we aim for spectacular ones, turning your digital marketing budget into a powerful engine for business growth.</p>`), evenLines: false },
          { heading: "Partner with the Digital Leaders in Hyderabad.", text: rich("<p>Choosing the right partner is critical. Choose a team that operates locally, thinks strategically, and executes flawlessly. We are committed to making your business the next success story with our dedicated, local digital marketing services in Hyderabad.</p>"), evenLines: true },
        ],
      },
      {
        image: pic("kKbEuu7tj2bW0bUADQQt4Mo0BBA.jpg"),
        parts: [
          { heading: "SEARCH ENGINE OPTIMIZATION", text: rich("<p>Looking to boost your online visibility and drive more traffic to your website? Our search engine optimisation SEO services are designed to help you achieve just that. With a team of experienced SEO specialists, we offer comprehensive solutions tailored to your specific business needs and objectives. From comprehensive solutions tailored to your specific business needs and objectives. From keyword research and on-page optimisation to link building and content creation, we'll work closely with you to develop and implement a customised SEO strategy that drives results. Whether you’re developing and implementing a customised SEO strategy that drives results. Whether you’re a small business or a large enterprise, we have the expertise to help you improve your search engine rankings and grow your online presence.</p>"), evenLines: true },
        ],
      },
    ],
  },
};

export type Content = typeof CONTENT;
export type PageKey = keyof Content;

/** "one\ntwo" (a multi-line CMS field) → ["one", "two"] */
export const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
