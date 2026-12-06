import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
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
    <>
      <SiteHeader />
      <article className="post">
        <Link className="post-back" href="/projects/">← All Projects</Link>
        <h1>{project.name}</h1>
        <p className="meta">{project.year}</p>
        <ul className="tags project-tags">
          {project.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {project.repo && (
          <p className="project-links">
            <a href={project.repo}>View source on GitHub →</a>
          </p>
        )}
        <div className="post-content" dangerouslySetInnerHTML={{ __html: project.html }} />
      </article>
    </>
  );
}
