import { ProjectRoute } from "@/components/project/ProjectRoute";
import { projectsIn } from "@/content/projects";
import { metaFor } from "@/lib/metadata";

export function generateStaticParams() {
  return projectsIn("digital-marketing").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/digital-marketing/[slug]">) {
  const { slug } = await params;
  return metaFor(`/digital-marketing/${slug}`);
}

export default function Page({ params }: PageProps<"/digital-marketing/[slug]">) {
  return <ProjectRoute section="digital-marketing" params={params} />;
}
