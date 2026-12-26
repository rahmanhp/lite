import type { HTMLAttributes } from "svelte/elements";
import type { PickablePerson } from "../people-picker";

export const LABELS = { chart: "Organization", show: "Show the {count} people under {name}", hide: "Hide the people under {name}" };

export type OrgPerson = PickablePerson & {
  /** The people who report to this one. */
  reports?: OrgPerson[];
};

export type OrgChartProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onselect"> & {
  root: OrgPerson;
  /** `list` goes down the page with steps to the right, for narrow places and big teams. */
  layout?: "tree" | "list";
  /** Levels that are open at the start. */
  defaultDepth?: number;
  onPersonSelect?: (person: OrgPerson) => void;
  labels?: Partial<typeof LABELS>;
};

export const total = (person: OrgPerson): number => (person.reports ?? []).reduce((sum, report) => sum + 1 + total(report), 0);

export type BranchProps = {
  person: OrgPerson;
  level: number;
  layout: "tree" | "list";
  depth: number;
  onPersonSelect?: (person: OrgPerson) => void;
  l: typeof LABELS;
};
