import Link from "next/link";
import Timeline from "@/components/Timeline";
import { experience, projects, site, volunteering } from "@/content/site";
import { formatDate, getPublishedPosts } from "@/lib/posts";

export default function Home() {
  const posts = getPublishedPosts();

  return (
    <main>
      <header className="intro">
        {/* 90px pixel art shown at exactly 2x, so every pixel stays square */}
        <img className="cat" src="/cat.png" width={180} height={180} alt="Pixel art of a red cat with hearts in its eyes" />
        <div>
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
        </div>
      </header>

      <section id="projects">
        <h2>Projects</h2>
        <ul className="rows">
          {projects.map((p) => (
            <li key={p.slug} className="row">
              <h3 className="row-label">
                <Link href={`/projects/${p.slug}/`}>{p.name}</Link>
              </h3>
              <div>
                <p>{p.description}</p>
                <p className="note">
                  {p.year}, {p.tags.join(", ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="experience">
        <h2>Experience</h2>
        <Timeline items={experience} />
      </section>

      <section id="volunteering">
        <h2>Volunteering</h2>
        <Timeline items={volunteering} />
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
