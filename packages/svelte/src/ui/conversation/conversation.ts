import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { conversation: "Conversation", latest: "Jump to latest" };

export type ConversationProps = HTMLAttributes<HTMLDivElement> & {
  /** Shown when there are no messages: a question and Suggestions. */
  empty?: RenderNode;
  /** There are no messages yet, so `empty` shows. */
  isEmpty?: boolean;
  /** Follows new text while the end is in view. */
  follow?: boolean;
  /** Called near the first message, to load older ones above it. */
  onReachStart?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** Space above the question that sits at the top (the padding of the list). */
export const GAP = 16;

export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
