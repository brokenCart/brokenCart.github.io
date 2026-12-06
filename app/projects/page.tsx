import type { Metadata } from "next";
import ProjectList from "@/components/ProjectList";
import CdLinks from "@/components/CdLinks";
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
          <CdLinks to={[{ path: "~", href: "/" }]} />
          <h1>All Projects</h1>
        </div>
        <section className="section section-first">
          <ProjectList projects={projects} />
        </section>
      </main>
    </>
  );
}
