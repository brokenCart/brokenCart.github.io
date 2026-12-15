import type { TimelineEntry } from "@/content/site";

export default function Timeline({ items }: { items: TimelineEntry[] }) {
  return (
    <ol className="rows">
      {items.map((item) => (
        <li key={item.title + item.dates} className="row">
          <p className="row-label">{item.dates}</p>
          <div>
            <h3>{item.title}</h3>
            <p className="note">{item.org}</p>
            {item.description && <p>{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
