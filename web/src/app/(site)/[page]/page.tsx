import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/blocks/Blocks";
import { getCustomPages } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

/** Pages built from sections in the CMS (Pages > Your pages), at thevividview.in/<address>. */
export async function generateStaticParams() {
  const list = (await getCustomPages()).map((p) => ({ page: p.slug }));
  return list.length ? list : [{ page: "_none" }]; // Cache Components needs one; it 404s
}

export async function generateMetadata({ params }: PageProps<"/[page]">) {
  const { page } = await params;
  return metaFor(`/${page}`);
}

async function Resolve({ params }: { params: PageProps<"/[page]">["params"] }) {
  const { page } = await params;
  const p = (await getCustomPages()).find((x) => x.slug === decodeURIComponent(page));
  if (!p) notFound();
  return (
    <main className={p.theme === "white" ? "bg-white" : "bg-forest"}>
      {p.sections.length ? <Blocks value={p.sections} /> : <h1 className="px-10 py-40 font-display text-5xl font-bold text-white">{p.title}</h1>}
    </main>
  );
}

export default function Page({ params }: PageProps<"/[page]">) {
  return (
    <Suspense fallback={<main className="min-h-screen w-full bg-forest" />}>
      <Resolve params={params} />
    </Suspense>
  );
}
