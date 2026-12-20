import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  return (await getProjects("branding")).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/branding/[slug]">) {
  const { slug } = await params;
  return metaFor(`/branding/${slug}`);
}

export default function Page({ params }: PageProps<"/branding/[slug]">) {
  return <ProjectRoute section="branding" params={params} />;
}
