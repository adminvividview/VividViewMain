import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  const list = (await getProjects("media-production")).map((p) => ({ slug: p.slug }));
  return list.length ? list : [{ slug: "_none" }]; // Cache Components needs one; it 404s
}

export async function generateMetadata({ params }: PageProps<"/media-production/[slug]">) {
  const { slug } = await params;
  return metaFor(`/media-production/${slug}`);
}

export default function Page({ params }: PageProps<"/media-production/[slug]">) {
  return <ProjectRoute section="media-production" params={params} />;
}
