import type { Role } from "@/content/site";

export type Organisation = { name: string; roles: Role[] };

/** Newest start first. */
const byStart = (a: Role, b: Role) => b.start.localeCompare(a.start);

/** A role is current until it's given an end date. */
export function currentRoles(roles: Role[]): Role[] {
  return roles.filter((r) => !r.end).sort(byStart);
}

/** Roles collated by organisation. Places with a current role come first, then the most recently left. */
export function byOrganisation(roles: Role[]): Organisation[] {
  const groups = new Map<string, Role[]>();
  for (const role of [...roles].sort(byStart)) {
    groups.set(role.org, [...(groups.get(role.org) ?? []), role]);
  }
  return [...groups]
    .map(([name, roles]) => ({ name, roles }))
    .sort((a, b) => lastMonth(b.roles).localeCompare(lastMonth(a.roles)) || byStart(a.roles[0], b.roles[0]));
}

/** "Sep 2025 – Present", from the earliest start to the latest end. */
export function formatDates(roles: Role[]): string {
  const start = roles.map((r) => r.start).sort()[0];
  const end = lastMonth(roles);
  return `${formatMonth(start)} – ${end === PRESENT ? "Present" : formatMonth(end)}`;
}

/** Sorts after every real month. */
const PRESENT = "9999-12";

function lastMonth(roles: Role[]): string {
  return roles.map((r) => r.end ?? PRESENT).sort().at(-1)!;
}

function formatMonth(month: string): string {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
