import { ProjectRoute } from "@/components/project/ProjectRoute";
import { projectsIn } from "@/content/projects";
import { metaFor } from "@/lib/metadata";

export function generateStaticParams() {
  return projectsIn("branding").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/branding/[slug]">) {
  const { slug } = await params;
  return metaFor(`/branding/${slug}`);
}

export default function Page({ params }: PageProps<"/branding/[slug]">) {
  return <ProjectRoute section="branding" params={params} />;
}
