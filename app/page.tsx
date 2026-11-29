import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Timeline from "@/components/Timeline";
import ProjectList from "@/components/ProjectList";
import { HOME_PROJECTS_LIMIT, HOME_TIMELINE_LIMIT, experience, projects, site, volunteering } from "@/content/site";
import { formatDate, getPublishedPosts } from "@/lib/posts";

export default function Home() {
  const posts = getPublishedPosts();

  return (
    <>
      <SiteHeader />

      <main>
        <section id="top" className="hero">
          <h1>{site.greeting}</h1>
          <p className="lead">{site.intro}</p>
        </section>

        <section id="experience" className="section section-first">
          <h2>Experience</h2>
          <Timeline
            items={experience.slice(0, HOME_TIMELINE_LIMIT)}
            more={experience.length > HOME_TIMELINE_LIMIT ? { href: "/experience/", label: "Full Experience History →" } : undefined}
          />
        </section>

        <section id="projects" className="section">
          <h2>Projects</h2>
          <p className="section-intro">Small things I&apos;ve worked on while learning.</p>
          <ProjectList
            projects={projects.slice(0, HOME_PROJECTS_LIMIT)}
            more={projects.length > HOME_PROJECTS_LIMIT ? { href: "/projects/", label: "All Projects →" } : undefined}
          />
        </section>

        <section id="writing" className="section">
          <h2>Writing</h2>
          <p className="section-intro">
            Notes from what I&apos;m learning, experiences, and things I figured out along the way.
          </p>
          <div className="rows">
            {posts.length === 0 ? (
              <p className="row empty">Empty for now. Check back later.</p>
            ) : (
              posts.map((post) => (
                <Link key={post.slug} className="row post-link" href={`/writing/${post.slug}/`}>
                  <span className="row-label">{formatDate(post.date)}</span>
                  <span className="row-body post-line">
                    <span className="post-title">{post.title}</span>
                    {post.tag && <span className="tag">{post.tag}</span>}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>

        <section id="volunteering" className="section">
          <h2>Volunteering</h2>
          <Timeline
            items={volunteering.slice(0, HOME_TIMELINE_LIMIT)}
            more={
              volunteering.length > HOME_TIMELINE_LIMIT
                ? { href: "/experience/#volunteering", label: "Full Volunteering History →" }
                : undefined
            }
          />
        </section>

        <section id="contact" className="section">
          <h2>Contact</h2>
          <p className="section-intro">Email is the easiest way to reach me.</p>
          <div className="contact-links">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={site.links.github} rel="me">GitHub</a>
            <a href={site.links.linkedin} rel="me">LinkedIn</a>
            {site.links.resume && <a href={site.links.resume}>Résumé</a>}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()}{" "}
          <Link className="btw" href="/snake/" title="Play Snake">
            {site.name}
          </Link>
          <span className="btw" aria-hidden="true"> · </span>
          <a className="btw" href={site.links.dotfiles}>i use arch btw</a>
        </p>
      </footer>
    </>
  );
}
