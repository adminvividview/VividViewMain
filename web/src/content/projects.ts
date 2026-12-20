import data from "./cms/projects.json";

/**
 * Project data exported from the Framer CMS (scripts/build-cms.py): import source and
 * no-database fallback. The site reads projects through src/lib/cms.ts.
 */
export type CmsImage = { src: string; alt?: string; width?: number; height?: number };
/** Framer compact rich text: [1, ...nodes]; node = [4, tag, attrs, ...children] | [5, text] */
export type RichText = unknown[] | null;

export type Project = {
  id: string;
  section: Section;
  slug: string;
  title: string;
  category: string;
  industry: string;
  filter: string | null;
  year: string | null;
  link: string | null;
  heroImage: CmsImage | null;
  mobileImage: CmsImage | null;
  logo: CmsImage | null;
  designSystem: CmsImage | null;
  typography: CmsImage | null;
  gallery: CmsImage[];
  videos: string[];
  overview: RichText;
  goals: RichText;
  challenges: RichText;
};

export type Section = "branding" | "digital-marketing" | "media-production" | "website-development";

export const PROJECTS = data as unknown as Project[];

/** A filter tab: label as shown on the live site, and the CMS Filter value it selects (null = All). */
export type Tab = { label: string; filter: string | null };

type Listing = {
  title: string;
  count: string;
  tabs: Tab[];
  /** Tab order below 1200px when it differs from desktop (Framer reorders per breakpoint). */
  tabletTabs?: Tab[];
  phoneTabs?: Tab[];
};

const t = (label: string, filter: string | null = label): Tab => ({ label, filter });
const ALL = t("All", null);

/** Listing page config, copied from the live pages (labels keep their original wording). */
export const LISTINGS: Record<Section, Listing> = {
  branding: {
    title: "branding",
    count: "50+",
    tabs: [ALL, t("Real Estate"), t("Fashion"), t("Gems & Jewellery", "Jewellery"), t("Food & Beverages"), t("Hospitality"), t("Education")],
    tabletTabs: [t("Food & Beverages"), t("Real Estate"), t("Fashion"), t("Hospitality"), t("Gems & Jewellery", "Jewellery"), t("Education")],
    phoneTabs: [t("Food & Beverages"), t("Real Estate"), t("Gems & Jewellery", "Jewellery"), t("Fashion"), t("Hospitality"), t("Education")],
  },
  "digital-marketing": {
    title: "Digital marketing",
    count: "10",
    tabs: [ALL, t("Overseas Education"), t("Interior Design"), t("Staffing Consulting", "Staffing"), t("Fashion"), t("Food & Beverages")],
    phoneTabs: [t("Food & Beverages"), t("Fashion"), t("Interior Design"), t("Overseas Education"), t("Staffing Consulting", "Staffing"), ALL],
  },
  "media-production": {
    title: "Media Production",
    count: "11",
    tabs: [ALL, t("Fashion"), t("Food & Beverages"), t("Interior Design")],
  },
  "website-development": {
    title: "Website Development",
    count: "5",
    tabs: [ALL, t("Real Estate"), t("FMCG"), t("Interior Design"), t("Pharmaceutical"), t("Packaged Food")],
  },
};
