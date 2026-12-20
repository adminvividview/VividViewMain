import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  return (await getProjects("website-development")).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/website-development/[slug]">) {
  const { slug } = await params;
  return metaFor(`/website-development/${slug}`);
}

export default function Page({ params }: PageProps<"/website-development/[slug]">) {
  return <ProjectRoute section="website-development" params={params} />;
}
