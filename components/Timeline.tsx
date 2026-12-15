import Link from "next/link";
import type { Role } from "@/content/site";
import { currentRoles, formatDates } from "@/lib/experience";

type Props = {
  roles: Role[];
  /** Link to the full list, shown when some roles have ended. */
  more: { href: string; label: string };
};

/** The roles held right now. */
export default function Timeline({ roles, more }: Props) {
  const current = currentRoles(roles);

  return (
    <>
      {current.length > 0 && (
        <ol className="rows">
          {current.map((role) => (
            <li key={role.org + role.title + role.start} className="row">
              <p className="row-label">{formatDates([role])}</p>
              <div>
                <h3>{role.title}</h3>
                <p className="note">{role.org}</p>
                {role.description && <p>{role.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
      {current.length < roles.length && (
        <p className="more">
          <Link href={more.href}>{more.label}</Link>
        </p>
      )}
    </>
  );
}
