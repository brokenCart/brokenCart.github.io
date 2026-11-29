import type { Metadata } from "next";
import Link from "next/link";
import ProjectList from "@/components/ProjectList";
import SiteHeader from "@/components/SiteHeader";
import { projects } from "@/content/site";

export const metadata: Metadata = { title: "Projects" };

/** Every project. The home page shows only the latest few. */
export default function ProjectsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="history-head">
          <Link className="post-back mono-link" href="/">cd ~</Link>
          <h1>All Projects</h1>
        </div>
        <section className="section section-first">
          <ProjectList projects={projects} />
        </section>
      </main>
    </>
  );
}
