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
