import { ProjectRoute } from "@/components/project/ProjectRoute";
import { getProjects } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export async function generateStaticParams() {
  return (await getProjects("digital-marketing")).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/digital-marketing/[slug]">) {
  const { slug } = await params;
  return metaFor(`/digital-marketing/${slug}`);
}

export default function Page({ params }: PageProps<"/digital-marketing/[slug]">) {
  return <ProjectRoute section="digital-marketing" params={params} />;
}
