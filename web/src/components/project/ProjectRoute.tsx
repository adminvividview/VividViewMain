import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Section } from "@/content/projects";
import { getPage, getProjects } from "@/lib/cms";
import { ProjectDetail } from "./ProjectDetail";

async function Resolve({ section, params }: { section: Section; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = (await getProjects(section)).find((p) => p.slug === slug);
  if (!project) notFound();
  return <ProjectDetail p={project} l={(await getPage("our-work")).labels} />;
}

/**
 * Route body for the four /<section>/[slug] pages. Params are read inside Suspense so
 * navigations stay instant (Cache Components); known slugs are still fully prerendered.
 */
export function ProjectRoute(props: { section: Section; params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen w-full bg-forest" />}>
      <Resolve {...props} />
    </Suspense>
  );
}
