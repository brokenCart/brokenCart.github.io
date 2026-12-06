import Link from "next/link";
import type { Project } from "@/content/site";

type Props = {
  projects: Project[];
  /** When set, the last divider turns into a dashed, fading line with this link under it. */
  more?: { href: string; label: string };
};

export default function ProjectList({ projects, more }: Props) {
  return (
    <div className="rows">
      {projects.map((p) => (
        <article key={p.name} className="row project-row">
          <p className="meta">{p.year}</p>
          <h3><Link href={`/projects/${p.slug}/`}>{p.name}</Link></h3>
          <p className="desc">{p.description}</p>
          <ul className="tags">
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </article>
      ))}
      {more && (
        <div className="rows-more">
          <span className="rows-tail" aria-hidden="true" />
          <Link className="mono-link" href={more.href}>{more.label}</Link>
        </div>
      )}
    </div>
  );
}
