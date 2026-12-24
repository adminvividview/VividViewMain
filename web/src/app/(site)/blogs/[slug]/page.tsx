import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogPost } from "@/components/blogs/BlogPost";
import { getPage, getPosts } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  const list = (await getPosts()).map((b) => ({ slug: b.slug }));
  return list.length ? list : [{ slug: "_none" }]; // Cache Components needs one; it 404s
}

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  return metaFor(`/blogs/${slug}`);
}

async function Resolve({ params }: { params: PageProps<"/blogs/[slug]">["params"] }) {
  const { slug } = await params;
  const b = (await getPosts()).find((x) => x.slug === decodeURIComponent(slug));
  if (!b) notFound();
  return <BlogPost b={b} c={await getPage("blog-page")} />;
}

export default function Page({ params }: PageProps<"/blogs/[slug]">) {
  return (
    <Suspense fallback={<main className="min-h-screen w-full bg-forest" />}>
      <Resolve params={params} />
    </Suspense>
  );
}
