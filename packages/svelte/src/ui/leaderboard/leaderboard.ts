import type { Snippet } from "svelte";
import type { HTMLOlAttributes } from "svelte/elements";
import type { PickablePerson } from "../people-picker";

export const LABELS = { rank: "Rank {rank}", up: "Up {count}", down: "Down {count}", same: "No change", you: "You" };

export type LeaderboardEntry = PickablePerson & {
  score: number;
  /** Places gained (+) or lost (−) since last time. */
  change?: number;
  /** The person who looks: the row stands out. */
  you?: boolean;
  /** The place, when the list leaves people out: 24 for the 24th. */
  rank?: number;
};

export type LeaderboardProps = Omit<HTMLOlAttributes, "children"> & {
  /** In any order: the highest score comes first. The same score gives the same place. */
  entries: LeaderboardEntry[];
  /** After the score, such as "pts". */
  unit?: string;
  /** A bar under each name that shows its score next to the first. */
  bars?: boolean;
  /** At the end of a row, in place of the change. */
  renderEnd?: Snippet<[entry: LeaderboardEntry]>;
  labels?: Partial<typeof LABELS>;
};

/** Gold, silver and bronze: the first three places. */
export const MEDALS = [
  "bg-(--liteds-amber-400) text-(--liteds-amber-950)",
  "bg-(--liteds-neutral-300) text-(--liteds-neutral-900)",
  "bg-(--liteds-amber-700) text-(--liteds-white)",
];
