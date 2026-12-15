import type { Role } from "@/content/site";
import { byOrganisation, formatDates } from "@/lib/experience";

/** Every role, past and present, collated by organisation. */
export default function OrganisationList({ roles }: { roles: Role[] }) {
  return (
    <ol className="rows">
      {byOrganisation(roles).map((org) => (
        <li key={org.name} className="row">
          <div className="row-label org">
            <h3>{org.name}</h3>
            {org.roles.length > 1 && <p className="note">{formatDates(org.roles)}</p>}
          </div>
          <ol className="roles">
            {org.roles.map((role) => (
              <li key={role.title + role.start}>
                <h4>{role.title}</h4>
                <p className="note">{formatDates([role])}</p>
                {role.description && <p>{role.description}</p>}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
