import type { HTMLButtonAttributes } from "svelte/elements";
import { type PersonColor, personColors } from "../data-utils";
import type { PickablePerson } from "../people-picker";

export const LABELS = {
  here: "{count} people here",
  oneHere: "1 person here",
  you: "You",
  active: "Active",
  idle: "Away",
  follow: "Follow",
  following: "Stop following",
};

export type PresentPerson = PickablePerson & {
  /** The ring around the picture, the same as the person's cursor. */
  color?: PersonColor;
  /** `idle` people are still here but do nothing: their picture fades. */
  state?: "active" | "idle";
  /** The person who looks. */
  you?: boolean;
};

export type PresenceBarProps = Omit<HTMLButtonAttributes, "children" | "value"> & {
  people: PresentPerson[];
  /** Pictures shown; the rest is a number. */
  max?: number;
  /** The person whose view is followed, by id. */
  following?: string | null;
  /** Adds a Follow button for each person in the list. */
  onFollow?: (id: string | null) => void;
  labels?: Partial<typeof LABELS>;
};

export const COLORS = Object.keys(personColors) as PersonColor[];

/** People without a color get one by their place. */
export const colorOf = (person: PresentPerson, i: number) => personColors[person.color ?? COLORS[i % COLORS.length]];
