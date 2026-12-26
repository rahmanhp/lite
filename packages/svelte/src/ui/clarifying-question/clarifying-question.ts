import type { HTMLFormAttributes } from "svelte/elements";

export const LABELS = { send: "Send", skip: "Skip", skipped: "Skipped" };

export type ClarifyingQuestionProps = Omit<HTMLFormAttributes, "onsubmit" | "children"> & {
  question: string;
  /** Two to four ready answers, the recommended one first. */
  answers: string[];
  /** More than one answer can be on. */
  multiple?: boolean;
  /** The answer that was given. Leave it out to let the card keep it; an empty list means it was skipped. */
  answer?: string[];
  onSend?: (answers: string[]) => void;
  /** Shows Skip when set: the assistant chooses. */
  onSkip?: () => void;
  labels?: Partial<typeof LABELS>;
};
