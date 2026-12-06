import Link from "next/link";
import type { TimelineEntry } from "@/content/site";

type Props = {
  items: TimelineEntry[];
  /** When set, the line continues as a dashed, fading tail that ends at this link. */
  more?: { href: string; label: string };
};

export default function Timeline({ items, more }: Props) {
  return (
    <div className="timeline-wrap">
      <ol className="timeline">
        {items.map((item) => (
          <li key={item.title + item.dates} className={`timeline-item${item.current ? " is-current" : ""}`}>
            <p className="meta">{item.dates}</p>
            <h3>{item.title}</h3>
            <p className="org">{item.org}</p>
            {item.description && <p className="desc">{item.description}</p>}
          </li>
        ))}
      </ol>
      {more && (
        <div className="timeline-more">
          <span className="timeline-tail" aria-hidden="true" />
          <Link className="mono-link" href={more.href}>{more.label}</Link>
        </div>
      )}
    </div>
  );
}
