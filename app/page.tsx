import Link from "next/link";
import ProjectList from "@/components/ProjectList";
import Timeline from "@/components/Timeline";
import { experience, projects, site, volunteering } from "@/content/site";
import { formatDate, getPublishedPosts } from "@/lib/posts";

export default function Home() {
  const posts = getPublishedPosts();
  const pinned = projects.filter((p) => p.pinned);

  return (
    <main>
      <header>
        <h1>{site.name}</h1>
        <p>
          {site.greeting} {site.intro}
        </p>
        <ul className="links">
          <li><a href={`mailto:${site.email}`}>Email</a></li>
          <li><a href={site.links.github} rel="me">GitHub</a></li>
          <li><a href={site.links.linkedin} rel="me">LinkedIn</a></li>
          {site.links.resume && <li><a href={site.links.resume}>Résumé</a></li>}
        </ul>
      </header>

      <section id="projects">
        <h2>Projects</h2>
        <ProjectList projects={pinned} />
        {pinned.length < projects.length && (
          <p className="more">
            <Link href="/projects/">All {projects.length} projects</Link>
          </p>
        )}
      </section>

      <section id="experience">
        <h2>Experience</h2>
        <Timeline roles={experience} more={{ href: "/experience/", label: "All experience" }} />
      </section>

      <section id="volunteering">
        <h2>Volunteering</h2>
        <Timeline roles={volunteering} more={{ href: "/experience/#volunteering", label: "All volunteering" }} />
      </section>

      {/* Appears once there is a published post in content/writing */}
      {posts.length > 0 && (
        <section id="writing">
          <h2>Writing</h2>
          <ul className="rows">
            {posts.map((post) => (
              <li key={post.slug} className="row">
                <p className="row-label">{formatDate(post.date)}</p>
                <div>
                  <h3><Link href={`/writing/${post.slug}/`}>{post.title}</Link></h3>
                  {post.tag && <p className="note">{post.tag}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="contact">
        <h2>Contact</h2>
        <p>
          Email is the easiest way to reach me: <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </section>
    </main>
  );
}
