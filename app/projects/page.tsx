import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import ProjectList from "@/components/ProjectList";
import { projects } from "@/content/site";

export const metadata: Metadata = { title: "Projects" };

/** Every project. The home page shows only the pinned ones. */
export default function ProjectsPage() {
  return (
    <main>
      <Breadcrumb />
      <h1>Projects</h1>
      <div className="listing">
        <ProjectList projects={projects} />
      </div>
    </main>
  );
}
