import Link from "next/link";
import type { Project } from "@/content/site";

export default function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="rows">
      {projects.map((p) => (
        <li key={p.slug} className="row">
          <h3 className="row-label">
            <Link href={`/projects/${p.slug}/`}>{p.name}</Link>
          </h3>
          <p>{p.description}</p>
        </li>
      ))}
    </ul>
  );
}
