import type { HTMLFormAttributes } from "svelte/elements";

export const LABELS = {
  vote: "Vote",
  change: "Change vote",
  votes: "{count} votes",
  oneVote: "1 vote",
  yours: "Your vote",
  closed: "Final results",
};

export type PollOption = {
  id: string;
  label: string;
  /** Votes of other people. The vote given here is added to it. */
  votes: number;
};

export type PollProps = Omit<HTMLFormAttributes, "onsubmit" | "defaultValue" | "onchange" | "children"> & {
  question: string;
  options: PollOption[];
  /** Ids this person voted for. An empty list shows the choices. */
  value?: string[];
  defaultValue?: string[];
  onVote?: (ids: string[]) => void;
  /** More than one answer can be chosen. */
  multiple?: boolean;
  /** Voting is over: only the results show. */
  closed?: boolean;
  /** Text after the number of votes, such as "2 days left". */
  note?: string;
  labels?: Partial<typeof LABELS>;
};
