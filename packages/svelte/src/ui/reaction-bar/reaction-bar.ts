import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  reactions: "Reactions",
  add: "Add a reaction",
  more: "More emoji",
  one: "{emoji} 1 person",
  many: "{emoji} {count} people",
  who: "{emoji} {names}",
  you: "You",
};

export type Reaction = {
  emoji: string;
  /** Everyone who chose it, this person too. */
  count: number;
  /** This person chose it. */
  mine?: boolean;
  /** Names of the others, shown when people point at it. */
  people?: string[];
};

export type ReactionBarProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onchange" | "defaultValue"> & {
  value?: Reaction[];
  defaultValue?: Reaction[];
  onValueChange?: (value: Reaction[]) => void;
  /** The emoji offered first. The button after them opens all emoji. */
  quick?: string[];
  /** Only the reactions that are there, without the button to add one. */
  canAdd?: boolean;
  labels?: Partial<typeof LABELS>;
};
