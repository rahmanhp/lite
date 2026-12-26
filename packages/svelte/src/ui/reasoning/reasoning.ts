import { Collapsible as CollapsiblePrimitive } from "bits-ui";
import type { Snippet } from "svelte";

export const LABELS = {
  thinking: "Thinking",
  /** Without `seconds`, the label only says that it is done. */
  done: (seconds?: number) =>
    seconds === undefined ? "Thought about it" : seconds === 1 ? "Thought for 1 second" : `Thought for ${seconds} seconds`,
};

export type ReasoningProps = Omit<CollapsiblePrimitive.RootProps, "defaultOpen" | "children"> & {
  status?: "thinking" | "done";
  /** Time shown in the label once it is done. */
  seconds?: number;
  /** Open while it thinks. It closes by itself when it is done, unless the person used the header. */
  defaultOpen?: boolean;
  labels?: Partial<typeof LABELS>;
  /** A summary of the steps, one element per step. Without it the header is plain text. */
  children?: Snippet;
};
