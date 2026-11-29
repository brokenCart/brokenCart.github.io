import type { TimelineEntry } from "@/content/site";

export default function Timeline({ items }: { items: TimelineEntry[] }) {
  return (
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
  );
}
