import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  user: "You",
  assistant: "Assistant",
  error: "The reply stopped before it was finished.",
  retry: "Try again",
};

export type MessageProps = HTMLAttributes<HTMLDivElement> & {
  /** Plain text, which keeps its line breaks. Use the content of the element for anything more, such as Markdown. */
  text?: string;
  /** Who is speaking. */
  from?: "user" | "assistant";
  /** `writing` shows a round cursor, `error` shows what went wrong and Try again. */
  status?: "done" | "writing" | "error";
  /** Row under a finished reply, such as Message Actions. */
  actions?: RenderNode;
  /** What went wrong, in words. */
  error?: RenderNode;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  /** Replaces the mark of the assistant, such as an Avatar. */
  mark?: RenderNode;
  labels?: Partial<typeof LABELS>;
};
