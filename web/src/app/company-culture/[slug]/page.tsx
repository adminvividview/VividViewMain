import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CulturePage } from "@/components/culture/CulturePage";
import { CULTURE } from "@/content/culture";
import { metaFor } from "@/lib/metadata";

export function generateStaticParams() {
  return CULTURE.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/company-culture/[slug]">) {
  const { slug } = await params;
  return metaFor(`/company-culture/${slug}`);
}

async function Resolve({ params }: { params: PageProps<"/company-culture/[slug]">["params"] }) {
  const { slug } = await params;
  const e = CULTURE.find((x) => x.slug === slug);
  if (!e) notFound();
  return <CulturePage e={e} />;
}

export default function Page({ params }: PageProps<"/company-culture/[slug]">) {
  return (
    <Suspense fallback={<main className="min-h-screen w-full bg-forest" />}>
      <Resolve params={params} />
    </Suspense>
  );
}
