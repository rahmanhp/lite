import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  restore: "Restore",
  /** The question after the first press. */
  question: "Go back to this point?",
  confirm: "Go back",
  cancel: "Cancel",
  restored: "Restored",
};

export type CheckpointProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> & {
  /** What was saved, such as "Before the new header". */
  title: string;
  /** When it was saved, or what changed since, such as "9:41". */
  details?: RenderNode;
  /** Shows Restore when set. Called after the question is answered with yes. */
  onRestore?: () => void;
  /** This is where the conversation is now, after going back to it. */
  restored?: boolean;
  /** What is lost, asked before going back. */
  warning?: RenderNode;
  labels?: Partial<typeof LABELS>;
};
