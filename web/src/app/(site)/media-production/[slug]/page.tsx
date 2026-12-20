import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  return (await getProjects("media-production")).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/media-production/[slug]">) {
  const { slug } = await params;
  return metaFor(`/media-production/${slug}`);
}

export default function Page({ params }: PageProps<"/media-production/[slug]">) {
  return <ProjectRoute section="media-production" params={params} />;
}
