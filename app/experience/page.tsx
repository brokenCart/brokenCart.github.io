import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Timeline from "@/components/Timeline";
import { experience, volunteering } from "@/content/site";

export const metadata: Metadata = { title: "Full Experience History" };

/** Every experience and volunteering entry. The home page shows only the latest few. */
export default function ExperiencePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="history-head">
          <Link className="post-back mono-link" href="/">cd ~</Link>
          <h1>Full Experience History</h1>
        </div>

        <section id="work" className="section">
          <h2>Experience</h2>
          <Timeline items={experience} />
        </section>

        <section id="volunteering" className="section">
          <h2>Volunteering</h2>
          <Timeline items={volunteering} />
        </section>
      </main>
    </>
  );
}
