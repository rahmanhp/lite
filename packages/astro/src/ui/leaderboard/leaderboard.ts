import type { PickablePerson } from "../people-picker/people-picker";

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
/** Gold, silver and bronze: the first three places. */
export const MEDALS = ["bg-(--liteds-amber-400) text-(--liteds-amber-950)", "bg-(--liteds-neutral-300) text-(--liteds-neutral-900)", "bg-(--liteds-amber-700) text-(--liteds-white)"];
