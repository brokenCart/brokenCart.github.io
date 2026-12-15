import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import { projects } from "@/content/site";
import { getProject } from "@/lib/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return { title: project.name, description: project.description };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <main>
      <Breadcrumb section={{ href: "/projects/", label: "Projects" }} />
      <h1>{project.name}</h1>
      <dl className="facts">
        <dt>Year</dt>
        <dd>{project.year}</dd>
        <dt>Built with</dt>
        <dd>{project.tags.join(", ")}</dd>
        {project.live && (
          <>
            <dt>Live site</dt>
            <dd><a href={project.live}>{bareUrl(project.live)}</a></dd>
          </>
        )}
        {project.repo && (
          <>
            <dt>Source</dt>
            <dd><a href={project.repo}>{bareUrl(project.repo)}</a></dd>
          </>
        )}
      </dl>
      <article className="prose" dangerouslySetInnerHTML={{ __html: project.html }} />
    </main>
  );
}

function bareUrl(url: string) {
  return url.replace(/^https?:\/\//, "");
}
