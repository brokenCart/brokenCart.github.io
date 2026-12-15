import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import OrganisationList from "@/components/OrganisationList";
import { experience, volunteering } from "@/content/site";

export const metadata: Metadata = { title: "Experience" };

/** Every role, past and present. The home page shows only the current ones. */
export default function ExperiencePage() {
  return (
    <main>
      <Breadcrumb />
      <h1>Experience</h1>

      <section id="work">
        <h2>Work</h2>
        <OrganisationList roles={experience} />
      </section>

      <section id="volunteering">
        <h2>Volunteering</h2>
        <OrganisationList roles={volunteering} />
      </section>
    </main>
  );
}
