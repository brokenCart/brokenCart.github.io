import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CdLinks from "@/components/CdLinks";
import PostContent from "@/components/PostContent";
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
        <CdLinks to={[{ path: "~", href: "/" }, { path: "~/projects", href: "/projects/" }]} />
        <h1>{project.name}</h1>
        <p className="meta">{project.year}</p>
        <ul className="tags project-tags">
          {project.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {(project.live || project.repo) && (
          <p className="project-links">
            {[project.live, project.repo].filter(Boolean).map((href) => (
              <a key={href} className="mono-link" href={href}>
                open {href!.replace(/^https?:\/\//, "")}{"\u00a0↗"}
              </a>
            ))}
          </p>
        )}
        <PostContent html={project.html} />
      </article>
    </>
  );
}
