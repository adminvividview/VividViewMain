import type { Access, CollectionAfterChangeHook, CollectionAfterDeleteHook, Field, GlobalAfterChangeHook } from "payload";

export const loggedIn: Access = ({ req }) => Boolean(req.user);

/** Visitors only ever see published documents; editors also see drafts. */
export const publishedOrLoggedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

/** Cache tag shared by every CMS read in src/lib/cms.ts. */
export const CMS_TAG = "cms";

async function refreshSite(context: Record<string, unknown>) {
  if (context.skipRefresh) return; // bulk import runs outside Next
  const { revalidatePath, revalidateTag } = await import("next/cache");
  revalidateTag(CMS_TAG, { expire: 0 });
  // The prebuilt [slug] shells embed build-time content without the tag; without this the first
  // visitor after publishing gets the old page (or a 404 for a new one).
  revalidatePath("/", "layout");
}

export const refreshAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  // Saving a draft of something that was never live changes nothing on the site.
  if (doc._status !== "draft" || previousDoc?._status === "published") await refreshSite(req.context);
  return doc;
};
export const refreshAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await refreshSite(req.context);
  return doc;
};

export const refreshGlobal: GlobalAfterChangeHook = async ({ doc, req }) => {
  if (doc._status !== "draft") await refreshSite(req.context);
  return doc;
};

export const slugField = (unique: boolean): Field => ({
  name: "slug",
  type: "text",
  required: true,
  index: true,
  unique,
  admin: { position: "sidebar", description: "Last part of the page address. Changing it breaks existing links." },
  validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9()-]+$/.test(v)) || "Use lowercase letters, numbers and dashes only.",
});

export const seoField: Field = {
  name: "seo",
  type: "group",
  label: "Google & social sharing",
  fields: [
    { name: "title", type: "text", admin: { description: "Browser tab and Google title. Defaults to the name." } },
    { name: "description", type: "textarea" },
    { name: "image", type: "upload", relationTo: "media", admin: { description: "Shown when the page is shared." } },
  ],
};
