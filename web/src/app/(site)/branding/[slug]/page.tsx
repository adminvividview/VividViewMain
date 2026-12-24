import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  const list = (await getProjects("branding")).map((p) => ({ slug: p.slug }));
  return list.length ? list : [{ slug: "_none" }]; // Cache Components needs one; it 404s
}

export async function generateMetadata({ params }: PageProps<"/branding/[slug]">) {
  const { slug } = await params;
  return metaFor(`/branding/${slug}`);
}

export default function Page({ params }: PageProps<"/branding/[slug]">) {
  return <ProjectRoute section="branding" params={params} />;
}
