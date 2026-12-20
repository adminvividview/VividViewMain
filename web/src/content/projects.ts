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
