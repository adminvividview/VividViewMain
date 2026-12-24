import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  const list = (await getProjects("website-development")).map((p) => ({ slug: p.slug }));
  return list.length ? list : [{ slug: "_none" }]; // Cache Components needs one; it 404s
}

export async function generateMetadata({ params }: PageProps<"/website-development/[slug]">) {
  const { slug } = await params;
  return metaFor(`/website-development/${slug}`);
}

export default function Page({ params }: PageProps<"/website-development/[slug]">) {
  return <ProjectRoute section="website-development" params={params} />;
}
