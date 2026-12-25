import type { PickablePerson } from "../people-picker";

export const LABELS = { chart: "Organization", show: "Show the {count} people under {name}", hide: "Hide the people under {name}" };

export type OrgPerson = PickablePerson & {
  /** The people who report to this one. */
  reports?: OrgPerson[];
};

export const total = (person: OrgPerson): number => (person.reports ?? []).reduce((sum, report) => sum + 1 + total(report), 0);
