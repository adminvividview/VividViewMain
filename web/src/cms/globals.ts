import type { Field, GlobalConfig } from "payload";
import { CONTENT, type Img, type PageKey } from "../content/site-content";
import { loggedIn, publishedOrLoggedIn, refreshGlobal } from "./shared";

/**
 * One editable screen per fixed page. Fields are generated from CONTENT (the original wording), so
 * a key added there shows up here. `notes` adds labels, help and limits by "page.path.to.key".
 */
type Note = { label?: string; help?: string; optional?: true; area?: true; options?: Record<string, string>; min?: number; max?: number; check?: "link" | "map" | "ga" | "digits"; kind?: "media" | "video" | "filter" | "number" };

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

const checks: Record<NonNullable<Note["check"]>, [RegExp, string]> = {
  link: [/^(\/|https:\/\/|mailto:|tel:)/, "Start with / for a page on this site, or https:// for another site."],
  map: [/^https:\/\/www\.google\.com\/maps\/embed\?/, "Paste an address that starts with https://www.google.com/maps/embed?"],
  ga: [/^G-[A-Z0-9]+$/, "Looks like G-XXXXXXXXXX."],
  digits: [/^\d+$/, "Digits only."],
};

const nice = (s: string) => {
  const t = s.replace(/([A-Z0-9]+)/g, " $1").toLowerCase().trim();
  return t[0].toUpperCase() + t.slice(1);
};
const isImg = (v: unknown) => typeof v === "object" && v !== null && "src" in v;
const isVideo = (v: Img | null) => Boolean(v?.src.endsWith(".mp4"));
const isRich = (v: unknown) => Array.isArray(v) && v[0] === 1;

function build(name: string, value: unknown, path: string): Field {
  const n = notes[path] ?? {};
  const label = n.label ?? nice(name);
  const required = !n.optional;
  const admin = n.help ? { description: n.help } : undefined;
  const check = n.check && checks[n.check];
  const validate = check && ((v: unknown) => (v ? check[0].test(String(v)) || check[1] : required ? "This field is required." : true));

  if (n.options) return { name, label, type: "select", required, admin, options: Object.entries(n.options).map(([value, label]) => ({ label, value })) };
  if (n.kind === "filter") return { name, label, type: "relationship", relationTo: "filters", admin };
  if (n.kind === "number" || typeof value === "number") return { name, label, type: "number", required, min: n.min ?? 0, admin };
  if (typeof value === "boolean") return { name, label, type: "checkbox", defaultValue: false, admin };
  if (isImg(value) || value === null) {
    const video = n.kind === "video" || isVideo(value as Img | null);
    const only = n.kind === "media" ? undefined : { mimeType: { contains: video ? "video" : "image" } };
    return { name, label, type: "upload", relationTo: "media", required, admin, filterOptions: only };
  }
  if (isRich(value)) return { name, label, type: "richText", required };
  if (Array.isArray(value)) {
    if (isImg(value[0])) return { name, label, type: "upload", relationTo: "media", hasMany: true, required, admin };
    const fields = Object.keys(value[0]).map((k) => build(k, value.map((r) => r[k]).find((v) => v !== null) ?? null, `${path}.${k}`));
    return { name, label, type: "array", required, minRows: n.min ?? 1, maxRows: n.max, admin: { ...admin, initCollapsed: true }, fields };
  }
  if (typeof value === "object") return { name, label, type: "group", admin, fields: Object.entries(value).map(([k, v]) => build(k, v, `${path}.${k}`)) };
  if (n.area || String(value).length > 70) return { name, label, type: "textarea", required, admin, ...(validate && { validate }) } as Field;
  return { name, label, type: "text", required, admin, ...(validate && { validate }) } as Field;
}

const LABELS: Record<PageKey, string> = {
  settings: "Site settings, menu & footer",
  home: "Home",
  "our-work": "Our work & project pages",
  services: "Our services",
  studios: "Vivid View Studios",
  who: "Who are we",
  "lets-talk": "Let's talk",
  "blog-page": "Blog page",
  "seo-landing": "Digital marketing in Hyderabad",
};

const clients: Field = {
  name: "clients",
  label: "Client logos",
  type: "array",
  admin: { description: "The logo pills that drop at the bottom of the page.", initCollapsed: true },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "logo", type: "upload", relationTo: "media", required: true },
    {
      type: "row",
      fields: [
        { name: "bg", label: "Background colour", type: "text", required: true, defaultValue: "#080808", validate: (v: unknown) => /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$|^rgba?\([\d., %/]+\)$|^[a-z]+$/i.test(String(v ?? "")) || "Use a colour such as #c9e265." },
        { name: "w", label: "Logo width", type: "number", required: true, defaultValue: 90 },
        { name: "h", label: "Logo height", type: "number", required: true, defaultValue: 60 },
        { name: "contain", label: "Keep logo proportions", type: "checkbox", defaultValue: true },
      ],
    },
  ],
};

export const Pages: GlobalConfig[] = (Object.keys(CONTENT) as PageKey[]).map((slug) => ({
  slug,
  label: LABELS[slug],
  admin: { group: slug === "settings" ? "Settings" : "Pages" },
  access: { read: publishedOrLoggedIn, update: loggedIn },
  hooks: { afterChange: [refreshGlobal] },
  versions: { drafts: true },
  fields: [...Object.entries(CONTENT[slug]).map(([k, v]) => build(k, v, `${slug}.${k}`)), ...(slug === "who" ? [clients] : [])],
}));

/** Kept apart from the public settings: who gets told about new enquiries is nobody else's business. */
export const Notifications: GlobalConfig = {
  slug: "notifications",
  label: "Enquiry emails",
  admin: { group: "Settings", description: "Every enquiry is saved under Enquiries. These addresses also get an email once email sending is set up." },
  access: { read: loggedIn, update: loggedIn },
  fields: [{ name: "emails", label: "Send new enquiries to", type: "text", hasMany: true }],
};
