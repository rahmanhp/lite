import { Toolbar } from "bits-ui";
import type { ComponentProps, Snippet } from "svelte";
import { IconButton } from "../icon-button";

export type MessageRating = "good" | "bad" | null;

export const LABELS = {
  actions: "Message actions",
  copy: "Copy",
  copied: "Copied",
  good: "Good reply",
  bad: "Bad reply",
  retry: "Try again",
};

export type MessageActionsProps = Omit<Toolbar.RootProps, "children"> & {
  /** What Copy puts on the clipboard. Shows Copy when set. */
  text?: string;
  rating?: MessageRating;
  /** Shows Good and Bad when set. A second press on the chosen one gives `null`. */
  onRatingChange?: (rating: MessageRating) => void;
  /** Shows Try again when set. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
  /** More controls at the end of the row, such as Branch Switcher. */
  children?: Snippet;
};

export type ActionProps = Omit<ComponentProps<typeof IconButton>, "aria-label"> & {
  label: string;
  /** Keep the tooltip open, to say what just happened. */
  hold?: boolean;
};
