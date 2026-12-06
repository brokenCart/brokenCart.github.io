import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { projects, type Project } from "@/content/site";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

export type ProjectPage = Project & { html: string };

/** A project plus its write-up from content/projects/<slug>.md, rendered to HTML. */
export function getProject(slug: string): ProjectPage | undefined {
  const project = projects.find((p) => p.slug === slug);
  if (!project) return undefined;
  const file = path.join(PROJECTS_DIR, `${slug}.md`);
  const body = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : project.description;
  return { ...project, html: marked.parse(body, { async: false }) as string };
}
