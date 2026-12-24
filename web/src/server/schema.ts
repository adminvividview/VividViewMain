/**
 * What can be edited, for the admin screens, the server checks and the Claude content tool alike.
 * Fixed pages get their fields from CONTENT (the original wording), so a key added there shows up
 * in the CMS by itself; NOTES adds labels, help text, choices and checks by "page.path.to.key".
 * Projects, blog posts and culture events have their fields listed here.
 * No server-only imports: the admin pages in the browser use this file too.
 */
import { CONTENT, type PageKey } from "@/content/site-content";

export type Check = "link" | "map" | "ga" | "digits" | "colour";
export type Field =
  | { t: "text"; label: string; help?: string; optional?: boolean; area?: boolean; check?: Check; options?: Record<string, string> }
  | { t: "number"; label: string; help?: string; optional?: boolean; min?: number }
  | { t: "bool"; label: string; help?: string }
  | { t: "date"; label: string; help?: string }
  | { t: "image"; label: string; help?: string; optional?: boolean; accept: "image" | "video" | "any" }
  | { t: "images"; label: string; help?: string }
  | { t: "videos"; label: string; help?: string }
  | { t: "rich"; label: string; help?: string }
  | { t: "group"; label: string; help?: string; fields: Fields }
  | { t: "list"; label: string; help?: string; min?: number; max?: number; fields: Fields }
  | { t: "blocks"; label: string; help?: string };
export type Fields = Record<string, Field>;

type Note = { label?: string; help?: string; optional?: true; area?: true; options?: Record<string, string>; min?: number; max?: number; check?: Check; kind?: "media" | "video" | "filter" | "number" };

const onePerLine = "One per line.";
const notes: Record<string, Note> = {
  "settings.whatsapp": { label: "WhatsApp number", help: "Digits only, with country code. Example: 919000219712", check: "digits" },
  "settings.address": { help: "The line break is kept in the footer.", area: true },
  "settings.mapsUrl": { label: "Google Maps link", check: "link" },
  "settings.mapEmbed": { label: "Google Maps embed address", help: "Google Maps > Share > Embed a map. Paste only the address inside src=\"…\".", check: "map", area: true },
  "settings.instagram": { check: "link" },
  "settings.facebook": { check: "link" },
  "settings.linkedin": { label: "LinkedIn", check: "link" },
  "settings.menu": { help: "Shown on the homepage, in the footer and in the floating menu.", max: 8 },
  "settings.menu.link": { check: "link" },
  "settings.menu.icon": { label: "Animated icon", options: { work: "Our work", people: "Who are we", services: "Services", blogs: "Blogs", talk: "Let's talk" } },
  "settings.menu.barOnly": { label: "Only in the floating menu" },
  "settings.ctaLabel": { label: "Round button text" },
  "settings.ctaLink": { label: "Round button link", check: "link" },
  "settings.blogsLabel": { label: "Footer blogs link text" },
  "home.topWords": { label: "Top left words" },
  "home.bottomWords": { label: "Bottom right words" },
  "home.headline": { label: "Headline artwork", help: "The centre words are a drawing (SVG). Fill in its alt text for Google." },
  "home.video": { kind: "video" },
  "home.videoPhone": { label: "Video on phones", kind: "video" },
  "our-work.counter": { label: "Projects counter" },
  "our-work.intro": { area: true, help: "Line breaks are kept on larger screens." },
  "services.services": { label: "Services", help: "Numbered automatically in this order.", min: 1 },
  "services.services.colours": {
    options: { "ink-lime": "Black with lime", "crimson-sun": "Red with yellow", "sun-crimson": "Yellow with red", "lime-forest": "Lime with green", "forest-lime": "Green with lime", "crimson-lime": "Red with lime" },
  },
  "services.services.points": { label: "Typical project includes", help: onePerLine, area: true },
  "services.imagePhone": { label: "Image on phones" },
  "studios.video": { label: "Header video", kind: "video", optional: true, help: "Used instead of Vimeo when set." },
  "studios.vimeoId": { label: "Vimeo video number", optional: true, check: "digits" },
  "studios.showcase.phases": { min: 3, max: 3 },
  "studios.showcase.phases.list1": { label: "Left list", help: onePerLine, area: true },
  "studios.showcase.phases.list2": { label: "Right list", help: onePerLine, area: true },
  "studios.types": { label: "Project types", max: 6 },
  "studios.lead": { label: "Studio lead" },
  "studios.btsTitle": { label: "Behind the scenes title" },
  "studios.btsMedia": { label: "Behind the scenes image or video", kind: "media" },
  "studios.work": { label: "Best work", max: 3 },
  "studios.work.image": { optional: true, kind: "media" },
  "studios.work.link": { optional: true, check: "link" },
  "studios.workLink": { label: "Button link", check: "link" },
  "studios.workButton": { label: "Button text" },
  "who.photoSets": { label: "Moving photo strip", help: "Each set flips through its photos.", min: 2 },
  "who.photoSets.speed": { help: "Milliseconds per photo.", min: 100 },
  "who.creatorLeft.photoPhone": { label: "Photo on phones" },
  "who.creatorRight.photoPhone": { label: "Photo on phones" },
  "who.storyImagePhone": { label: "Story image on phones" },
  "who.team.media": { label: "Photo or video", kind: "media" },
  "who.team.wide": { label: "Full width card" },
  "who.industries": { help: "Positions are fixed. Phones hide the 3rd and 10th.", max: 10 },
  "lets-talk.form.budgets": { label: "Budget choices", help: onePerLine, area: true },
  "lets-talk.form.sources": { label: "How you heard choices", help: onePerLine, area: true },
  "lets-talk.form.thanks": { label: "Button text after sending" },
  "seo-landing.sections.image": { label: "Image above", optional: true },
  "seo-landing.sections.parts.heading": { optional: true },
  "seo-landing.sections.parts.evenLines": { label: "Balance line lengths" },
};
for (const s of ["branding", "digitalMarketing", "mediaProduction", "websiteDevelopment"]) {
  notes[`our-work.${s}.cardTitle`] = { label: "Name on Our Work page" };
  notes[`our-work.${s}.title`] = { label: "Title on its own page" };
  notes[`our-work.${s}.count`] = { label: "Number of projects shown" };
  notes[`our-work.${s}.tabs`] = { label: "Filter tabs" };
  notes[`our-work.${s}.tabs.filter`] = { kind: "filter", optional: true, help: "Empty shows every project." };
  for (const d of ["tablet", "phone"]) notes[`our-work.${s}.tabs.${d}Position`] = { kind: "number", optional: true, min: 0, help: "Empty keeps this order, 0 hides the tab." };
}

export const nice = (s: string) => {
  const t = s.replace(/([A-Z0-9]+)/g, " $1").toLowerCase().trim();
  return t[0].toUpperCase() + t.slice(1);
};
const isImg = (v: unknown) => typeof v === "object" && v !== null && "src" in v;
const isRich = (v: unknown) => Array.isArray(v) && v[0] === 1;

/** Field of a fixed page, guessed from its original value and refined by its note. */
function infer(name: string, value: unknown, path: string): Field {
  const n = notes[path] ?? {};
  const label = n.label ?? nice(name);
  const base = { label, help: n.help };
  if (n.options) return { t: "text", ...base, options: n.options, optional: n.optional };
  if (n.kind === "filter") return { t: "text", ...base, optional: true };
  if (n.kind === "number" || typeof value === "number") return { t: "number", ...base, optional: n.optional ?? value === null, min: n.min ?? 0 };
  if (typeof value === "boolean") return { t: "bool", ...base };
  if (isImg(value) || value === null) {
    const video = n.kind === "video" || String((value as { src?: string } | null)?.src ?? "").endsWith(".mp4");
    return { t: "image", ...base, optional: n.optional, accept: n.kind === "media" ? "any" : video ? "video" : "image" };
  }
  if (isRich(value)) return { t: "rich", ...base };
  if (Array.isArray(value)) {
    if (isImg(value[0])) return { t: "images", ...base };
    const row = value[0] as Record<string, unknown>;
    const fields = Object.fromEntries(Object.keys(row).map((k) => [k, infer(k, value.map((r) => r[k]).find((v) => v !== null) ?? null, `${path}.${k}`)]));
    return { t: "list", ...base, min: n.min, max: n.max, fields };
  }
  if (typeof value === "object") return { t: "group", ...base, fields: Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, infer(k, v, `${path}.${k}`)])) };
  return { t: "text", ...base, optional: n.optional, check: n.check, area: n.area ?? String(value).length > 70 };
}

export type PageId = PageKey | "seo";

export const PAGE_LABELS: Record<PageId, string> = {
  seo: "Google titles of fixed pages",
  settings: "Site settings, menu & footer",
  home: "Home",
  "our-work": "Our work & project lists",
  services: "Our services",
  studios: "Vivid View Studios",
  who: "Who are we",
  "lets-talk": "Let's talk",
  "blog-page": "Blog page",
  "seo-landing": "Digital marketing in Hyderabad",
};

/** Where each page can be previewed. */
export const PAGE_PATHS: Record<PageId, string> = {
  settings: "/our-work",
  home: "/",
  "our-work": "/our-work",
  services: "/our-services",
  studios: "/vivid-view-studios",
  who: "/who-are-we",
  "lets-talk": "/lets-talk",
  "blog-page": "/blogs",
  "seo-landing": "/digital-marketing-services-in-hyderabad",
  seo: "/",
};

const seo: Field = {
  t: "group",
  label: "Google & social sharing",
  help: "Leave empty to use the name and description.",
  fields: {
    title: { t: "text", label: "Google title", optional: true },
    description: { t: "text", label: "Google description", optional: true, area: true },
    image: { t: "image", label: "Share image", optional: true, accept: "image", help: "Shown when the page is shared on WhatsApp, LinkedIn and others." },
  },
};

// ---------- Sections (page builder) ----------
// A "blocks" field holds a list of sections: { type, ...fields of that type }. Each type is drawn by
// src/components/blocks/Blocks.tsx. Add a type here and there, and it appears in the CMS by itself.

const BACKGROUNDS = { forest: "Dark green", white: "White", lime: "Lime", sun: "Yellow", ink: "Black", crimson: "Red" };
const background: Field = { t: "text", label: "Background", options: BACKGROUNDS };
const button = {
  buttonText: { t: "text", label: "Button text", optional: true },
  buttonLink: { t: "text", label: "Button link", optional: true, check: "link", help: "For example /lets-talk or https://…" },
} satisfies Fields;

export const BLOCKS: Record<string, { label: string; about: string; fields: Fields }> = {
  hero: {
    label: "Hero",
    about: "Big heading with a picture or video behind it.",
    fields: {
      heading: { t: "text", label: "Heading" },
      text: { t: "text", label: "Text under the heading", optional: true, area: true },
      media: { t: "image", label: "Background picture or video", optional: true, accept: "any" },
      ...button,
      background,
    },
  },
  text: {
    label: "Text",
    about: "A heading and formatted text.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      body: { t: "rich", label: "Text" },
      align: { t: "text", label: "Alignment", options: { left: "Left", center: "Centre" } },
      background,
    },
  },
  imageText: {
    label: "Image with text",
    about: "A picture next to a heading, text and button.",
    fields: {
      heading: { t: "text", label: "Heading" },
      body: { t: "rich", label: "Text" },
      media: { t: "image", label: "Picture or video", accept: "any" },
      side: { t: "text", label: "Picture on the", options: { left: "Left", right: "Right" } },
      ...button,
      background,
    },
  },
  image: {
    label: "Image",
    about: "One picture or video, with a caption.",
    fields: {
      media: { t: "image", label: "Picture or video", accept: "any" },
      caption: { t: "text", label: "Caption", optional: true },
      width: { t: "text", label: "Width", options: { contained: "Inside the margins", full: "Full width" } },
      background,
    },
  },
  gallery: {
    label: "Gallery",
    about: "A grid of pictures.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      images: { t: "images", label: "Pictures" },
      columns: { t: "text", label: "Pictures per row", options: { "3": "3", "2": "2", "4": "4" } },
      background,
    },
  },
  video: {
    label: "Video",
    about: "An uploaded video, or a YouTube or Vimeo link.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      file: { t: "image", label: "Uploaded video", optional: true, accept: "video" },
      url: { t: "text", label: "Or a YouTube / Vimeo link", optional: true, check: "link" },
      background,
    },
  },
  cards: {
    label: "Cards",
    about: "Boxes side by side, for services, features or team members.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      intro: { t: "text", label: "Intro", optional: true, area: true },
      items: {
        t: "list",
        label: "Cards",
        fields: {
          title: { t: "text", label: "Title" },
          text: { t: "text", label: "Text", optional: true, area: true },
          image: { t: "image", label: "Picture", optional: true, accept: "image" },
          link: { t: "text", label: "Link", optional: true, check: "link" },
        },
      },
      background,
    },
  },
  stats: {
    label: "Numbers",
    about: "Big numbers with a label, like 150+ projects.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      items: { t: "list", label: "Numbers", max: 6, fields: { value: { t: "text", label: "Number" }, label: { t: "text", label: "Label" } } },
      background,
    },
  },
  faq: {
    label: "Questions",
    about: "Questions that open to show the answer.",
    fields: {
      heading: { t: "text", label: "Heading", optional: true },
      items: { t: "list", label: "Questions", fields: { question: { t: "text", label: "Question" }, answer: { t: "text", label: "Answer", area: true } } },
      background,
    },
  },
  cta: {
    label: "Call to action",
    about: "A bold heading with a button, for example to Let's talk.",
    fields: {
      heading: { t: "text", label: "Heading" },
      text: { t: "text", label: "Text", optional: true, area: true },
      buttonText: { t: "text", label: "Button text" },
      buttonLink: { t: "text", label: "Button link", check: "link" },
      background,
    },
  },
  quote: {
    label: "Quote",
    about: "A client quote or testimonial.",
    fields: {
      quote: { t: "text", label: "Quote", area: true },
      author: { t: "text", label: "Who said it", optional: true },
      role: { t: "text", label: "Their role or company", optional: true },
      photo: { t: "image", label: "Photo", optional: true, accept: "image" },
      background,
    },
  },
  buttons: {
    label: "Buttons",
    about: "One or more buttons in a row.",
    fields: {
      items: { t: "list", label: "Buttons", min: 1, max: 4, fields: { text: { t: "text", label: "Text" }, link: { t: "text", label: "Link", check: "link" } } },
      align: { t: "text", label: "Alignment", options: { center: "Centre", left: "Left" } },
      background,
    },
  },
  spacer: {
    label: "Space",
    about: "Empty space between sections.",
    fields: { size: { t: "text", label: "Height", options: { m: "Medium", s: "Small", l: "Large" } }, background },
  },
};

const sections: Field = { t: "blocks", label: "Extra sections", help: "Sections added below the page's own content. Drag to change the order." };

const clients: Field = {
  t: "list",
  label: "Client logos",
  help: "The logo pills that drop at the bottom of the page.",
  fields: {
    name: { t: "text", label: "Client name" },
    logo: { t: "image", label: "Logo", accept: "image" },
    bg: { t: "text", label: "Background colour", check: "colour", help: "For example #080808 or white." },
    w: { t: "number", label: "Logo width", min: 1 },
    h: { t: "number", label: "Logo height", min: 1 },
    contain: { t: "bool", label: "Keep logo proportions" },
  },
};

export const PAGE_FIELDS = Object.fromEntries(
  (Object.keys(CONTENT) as PageKey[]).map((key) => [
    key,
    {
      ...Object.fromEntries(Object.entries(CONTENT[key]).map(([k, v]) => [k, infer(k, v, `${key}.${k}`)])),
      ...(key === "who" ? { clients } : {}),
      ...(key === "settings" ? {} : { sections }),
    } as Fields,
  ]),
) as Record<PageId, Fields>;

PAGE_FIELDS.seo = {
  pages: {
    t: "list",
    label: "Pages",
    help: "Google title, description and share image of each fixed page.",
    fields: {
      path: { t: "text", label: "Page address", check: "link", help: "For example /our-work" },
      title: { t: "text", label: "Google title" },
      description: { t: "text", label: "Google description", area: true },
      image: { t: "image", label: "Share image", optional: true, accept: "image" },
    },
  },
};

export const SECTIONS: Record<string, string> = {
  branding: "Branding",
  "digital-marketing": "Digital marketing",
  "media-production": "Media production",
  "website-development": "Website development",
};

const slug: Field = { t: "text", label: "Page address", help: "Last part of the address, for example hungry-broz. Lowercase letters, numbers and dashes. Changing it breaks old links." };

export type ItemKind = "project" | "post" | "culture" | "custom";

/** Addresses new pages cannot take, because the site already uses them. */
export const RESERVED = ["admin", "api", "files", "media", "svg", "blogs", "branding", "company-culture", "digital-marketing", "media-production", "website-development", "our-work", "our-services", "vivid-view-studios", "who-are-we", "lets-talk", "digital-marketing-services-in-hyderabad", "sitemap", "robots", "_missing", "_next"];

export const ITEMS: Record<ItemKind, { label: string; plural: string; title: string; fields: Fields; path: (d: Record<string, unknown>) => string }> = {
  project: {
    label: "Project",
    plural: "Projects",
    title: "title",
    path: (d) => `/${d.section}/${d.slug}`,
    fields: {
      title: { t: "text", label: "Project name" },
      section: { t: "text", label: "Section", options: SECTIONS },
      slug,
      filter: { t: "text", label: "Filter tab", optional: true, help: "Which filter tab on the section page shows it, for example Fashion." },
      category: { t: "text", label: "Category", optional: true },
      industry: { t: "text", label: "Industry", optional: true },
      year: { t: "text", label: "Year", optional: true },
      link: { t: "text", label: "Client website", optional: true, check: "link" },
      overview: { t: "rich", label: "Overview" },
      goals: { t: "rich", label: "Goals" },
      challenges: { t: "rich", label: "Challenges" },
      heroImage: { t: "image", label: "Main image", optional: true, accept: "image" },
      mobileImage: { t: "image", label: "Main image on phones", optional: true, accept: "image" },
      logo: { t: "image", label: "Logo / phone card", optional: true, accept: "image" },
      designSystem: { t: "image", label: "Design system", optional: true, accept: "image" },
      typography: { t: "image", label: "Typography", optional: true, accept: "image" },
      gallery: { t: "images", label: "Gallery" },
      videos: { t: "videos", label: "Videos" },
      seo,
    },
  },
  post: {
    label: "Blog post",
    plural: "Blog posts",
    title: "title",
    path: (d) => `/blogs/${d.slug}`,
    fields: {
      title: { t: "text", label: "Title" },
      slug,
      filter: { t: "text", label: "Placement", options: { main: "Top story", f: "Featured", a: "Latest" } },
      date: { t: "date", label: "Date" },
      author: { t: "text", label: "Author" },
      image: { t: "image", label: "Cover image", optional: true, accept: "image" },
      description: { t: "text", label: "Short description", area: true, optional: true },
      content: { t: "rich", label: "Content" },
      content2: { t: "rich", label: "Content (second part)" },
      seo,
    },
  },
  culture: {
    label: "Culture event",
    plural: "Culture events",
    title: "name",
    path: (d) => `/company-culture/${d.slug}`,
    fields: {
      name: { t: "text", label: "Event name" },
      slug,
      content: { t: "rich", label: "Text" },
      images: { t: "images", label: "Photos", help: "Phones and tablets show the first five." },
      seo,
    },
  },
  custom: {
    label: "Page",
    plural: "Your pages",
    title: "title",
    path: (d) => `/${d.slug}`,
    fields: {
      title: { t: "text", label: "Page name", help: "Shown in the browser tab and on Google unless set below." },
      slug: { ...slug, help: "The address: thevividview.in/<this>. Lowercase letters, numbers and dashes." } as Field,
      description: { t: "text", label: "Short description", optional: true, area: true, help: "Used by Google when nothing is set below." },
      theme: { t: "text", label: "Page colour", options: { forest: "Dark green", white: "White" }, help: "Behind and between the sections." },
      sections: { t: "blocks", label: "Sections", help: "Add sections, then drag them into order." },
      seo,
    },
  },
};

/** Empty value of a field, for new items and new list rows. */
export function blank(f: Field): unknown {
  switch (f.t) {
    case "text": return f.options ? Object.keys(f.options)[0] : "";
    case "number": return f.optional ? null : 0;
    case "bool": return false;
    case "date": return new Date().toISOString().slice(0, 10);
    case "image": return null;
    case "images": case "videos": case "list": return [];
    case "rich": return null;
    case "blocks": return [];
    case "group": return blankOf(f.fields);
  }
}
export const blankOf = (fields: Fields) => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, blank(f)]));

const CHECKS: Record<Check, [RegExp, string]> = {
  link: [/^(\/|https:\/\/|mailto:|tel:)/, "Start with / for a page on this site, or https:// for another site."],
  map: [/^https:\/\/www\.google\.com\/maps\/embed\?/, "Paste an address that starts with https://www.google.com/maps/embed?"],
  ga: [/^G-[A-Z0-9]+$/, "Looks like G-XXXXXXXXXX."],
  digits: [/^\d+$/, "Digits only."],
  colour: [/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$|^rgba?\([\d., %/]+\)$|^[a-z]+$/i, "Use a colour like #080808, rgb(0, 0, 0) or white."],
};

export type Problem = { path: string; message: string };

/** Checks a value against its fields. Unknown keys are kept as they are (old data, extra settings). */
export function validate(fields: Fields, value: unknown, base = ""): Problem[] {
  const out: Problem[] = [];
  const v = (value ?? {}) as Record<string, unknown>;
  for (const [k, f] of Object.entries(fields)) {
    const path = base ? `${base}.${k}` : k;
    const x = v[k];
    const bad = (message: string) => out.push({ path, message: `${f.label}: ${message}` });
    switch (f.t) {
      case "text": {
        if (x !== null && x !== undefined && typeof x !== "string") { bad("must be text."); break; }
        const s = (x as string | null) ?? "";
        if (!s.trim()) { if (!f.optional && !f.options) bad("is required."); break; }
        if (f.options && !(s in f.options)) bad(`choose one of: ${Object.values(f.options).join(", ")}.`);
        if (f.check && !CHECKS[f.check][0].test(s)) bad(CHECKS[f.check][1]);
        if (k === "slug" && !/^[a-z0-9()-]+$/.test(s)) bad("use lowercase letters, numbers and dashes only.");
        break;
      }
      case "number":
        if (x === null || x === undefined || x === "") { if (!f.optional) bad("is required."); }
        else if (typeof x !== "number" || !Number.isFinite(x)) bad("must be a number.");
        else if (f.min !== undefined && x < f.min) bad(`must be at least ${f.min}.`);
        break;
      case "bool": if (typeof x !== "boolean") bad("must be yes or no."); break;
      case "date": if (typeof x !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x)) bad("must be a date like 2026-12-31."); break;
      case "image":
        if (x === null || x === undefined) { if (f.optional === false) bad("is required."); break; }
        if (typeof x !== "object" || typeof (x as { src?: unknown }).src !== "string") bad("must be a file from the media library.");
        break;
      case "images":
        if (!Array.isArray(x) || x.some((i) => typeof i?.src !== "string")) bad("must be files from the media library.");
        break;
      case "videos":
        if (!Array.isArray(x) || x.some((i) => typeof i !== "string")) bad("must be video addresses.");
        break;
      case "rich":
        if (x !== null && x !== undefined && !(Array.isArray(x) && x[0] === 1)) bad("is not valid text.");
        break;
      case "group": out.push(...validate(f.fields, x, path)); break;
      case "blocks":
        if (x === undefined || x === null) break;
        if (!Array.isArray(x)) { bad("must be a list of sections."); break; }
        x.forEach((b, i) => {
          const def = BLOCKS[(b as { type?: string })?.type ?? ""];
          if (!def) out.push({ path: `${path}.${i}`, message: `${f.label}: section ${i + 1} has an unknown type.` });
          else out.push(...validate(def.fields, b, `${path}.${i}`));
        });
        break;
      case "list":
        if (!Array.isArray(x)) { bad("must be a list."); break; }
        if (f.min !== undefined && x.length < f.min) bad(`needs at least ${f.min}.`);
        if (f.max !== undefined && x.length > f.max) bad(`can have at most ${f.max}.`);
        x.forEach((row, i) => out.push(...validate(f.fields, row, `${path}.${i}`)));
        break;
    }
  }
  return out;
}
