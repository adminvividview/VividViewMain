import type { CollectionConfig } from "payload";
import { loggedIn, publishedOrLoggedIn, refreshAfterChange, refreshAfterDelete, seoField, slugField } from "./shared";

const hooks = { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] };
const editorsOnly = { create: loggedIn, update: loggedIn, delete: loggedIn };

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: { useAsTitle: "email", group: "Settings" },
  fields: [{ name: "name", type: "text" }],
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Media file", plural: "Media library" },
  admin: { group: "Content" },
  access: { read: () => true, ...editorsOnly },
  hooks,
  upload: {
    staticDir: process.env.CMS_MEDIA_DIR ?? "../media-archive/cms",
    mimeTypes: ["image/*", "video/mp4", "video/webm"],
    adminThumbnail: "thumbnail",
    imageSizes: [{ name: "thumbnail", width: 320, formatOptions: { format: "webp" } }],
  },
  fields: [{ name: "alt", type: "text", label: "Description (alt text)", admin: { description: "Read out by screen readers and used by Google." } }],
};

const SECTIONS = [
  { label: "Branding", value: "branding" },
  { label: "Digital marketing", value: "digital-marketing" },
  { label: "Media production", value: "media-production" },
  { label: "Website development", value: "website-development" },
];

/** Values for the filter tabs on the project listing pages. */
export const Filters: CollectionConfig = {
  slug: "filters",
  labels: { singular: "Project filter", plural: "Project filters" },
  admin: { useAsTitle: "name", group: "Settings" },
  access: { read: () => true, ...editorsOnly },
  hooks,
  fields: [{ name: "name", type: "text", required: true, unique: true }],
};

/** Let's Talk submissions. Written only by the server (src/app/api/lets-talk). */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  labels: { singular: "Enquiry", plural: "Enquiries" },
  admin: { useAsTitle: "name", group: "Inbox", defaultColumns: ["name", "company", "budget", "status", "createdAt"] },
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [
    { name: "status", type: "select", defaultValue: "new", options: [{ label: "New", value: "new" }, { label: "Contacted", value: "contacted" }, { label: "Closed", value: "closed" }], admin: { position: "sidebar" } },
    ...(["name", "email", "phone", "city", "company", "budget", "services", "source"] as const).map((name) => ({ name, type: "text" as const, admin: { readOnly: true } })),
    { name: "about", label: "About the project", type: "textarea", admin: { readOnly: true } },
    { name: "notes", label: "Your notes", type: "textarea" },
  ],
};

/** Newsletter sign-ups. Written only by the server (src/app/api/subscribe). */
export const Subscribers: CollectionConfig = {
  slug: "subscribers",
  labels: { singular: "Newsletter subscriber", plural: "Newsletter subscribers" },
  admin: { useAsTitle: "email", group: "Inbox", defaultColumns: ["email", "createdAt"] },
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [{ name: "email", type: "email", required: true, unique: true }],
};

const image = (name: string, label: string) => ({ name, label, type: "upload" as const, relationTo: "media" as const });

export const Projects: CollectionConfig = {
  slug: "projects",
  orderable: true,
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "section", "filter", "_status"], listSearchableFields: ["title", "slug"] },
  access: { read: publishedOrLoggedIn, ...editorsOnly },
  hooks,
  versions: { drafts: true },
  // The same client can have a project in several sections.
  indexes: [{ fields: ["section", "slug"], unique: true }],
  fields: [
    { name: "title", type: "text", required: true },
    { name: "section", type: "select", options: SECTIONS, required: true, index: true, admin: { position: "sidebar" } },
    slugField(false),
    { name: "filter", type: "relationship", relationTo: "filters", admin: { position: "sidebar", description: "Which filter tab shows this project." } },
    { type: "row", fields: [{ name: "category", type: "text" }, { name: "industry", type: "text" }, { name: "year", type: "text" }] },
    { name: "link", type: "text", label: "Client link" },
    {
      type: "tabs",
      tabs: [
        { label: "Text", fields: [{ name: "overview", type: "richText" }, { name: "goals", type: "richText" }, { name: "challenges", type: "richText" }] },
        {
          label: "Images & video",
          fields: [
            image("heroImage", "Main image"),
            image("mobileImage", "Main image on phones"),
            image("logo", "Logo / phone card"),
            image("designSystem", "Design system"),
            image("typography", "Typography"),
            { name: "gallery", type: "upload", relationTo: "media", hasMany: true },
            { name: "videos", type: "upload", relationTo: "media", hasMany: true, filterOptions: { mimeType: { contains: "video" } } },
          ],
        },
        { label: "SEO", fields: [seoField] },
      ],
    },
  ],
};

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Blog post", plural: "Blog posts" },
  orderable: true,
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "placement", "date", "_status"] },
  access: { read: publishedOrLoggedIn, ...editorsOnly },
  hooks,
  versions: { drafts: true },
  fields: [
    { name: "title", type: "text", required: true },
    slugField(true),
    {
      name: "placement", type: "select", required: true, defaultValue: "latest", admin: { position: "sidebar" },
      options: [{ label: "Top story", value: "main" }, { label: "Featured", value: "featured" }, { label: "Latest", value: "latest" }],
    },
    { name: "date", type: "date", required: true, defaultValue: () => new Date().toISOString(), admin: { position: "sidebar" } },
    { name: "author", type: "text", defaultValue: "Vivid's Desk", admin: { position: "sidebar" } },
    image("image", "Cover image"),
    { name: "description", type: "textarea" },
    { name: "content", type: "richText" },
    { name: "content2", type: "richText", label: "Content (second part)" },
    seoField,
  ],
};

export const Culture: CollectionConfig = {
  slug: "culture",
  labels: { singular: "Culture event", plural: "Culture events" },
  orderable: true,
  admin: { useAsTitle: "name", group: "Content" },
  access: { read: publishedOrLoggedIn, ...editorsOnly },
  hooks,
  versions: { drafts: true },
  fields: [
    { name: "name", type: "text", required: true },
    slugField(true),
    { name: "content", type: "richText" },
    { name: "images", type: "upload", relationTo: "media", hasMany: true, admin: { description: "Phones and tablets show the first five." } },
    seoField,
  ],
};

export const PageSeo: CollectionConfig = {
  slug: "page-seo",
  labels: { singular: "Page SEO", plural: "Page SEO" },
  admin: { useAsTitle: "path", group: "Settings", description: "Google titles and descriptions for the fixed pages." },
  access: { read: () => true, ...editorsOnly },
  hooks,
  fields: [{ name: "path", type: "text", required: true, unique: true, admin: { description: "For example /our-work" } }, seoField],
};
