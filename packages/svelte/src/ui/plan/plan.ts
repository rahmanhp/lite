import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = {
  start: "Start",
  edit: "Edit plan",
  writing: "Writing the plan",
  ready: "The plan is ready",
  approved: "Plan approved",
};

export type PlanStep = {
  id: string;
  /** What happens, as a verb and an object. */
  title: string;
  /** One line more, such as the files it touches. */
  details?: RenderNode;
};

export type PlanProps = Omit<HTMLAttributes<HTMLElement>, "title" | "children"> & {
  /** The goal in a few words. */
  title: string;
  /** One or two sentences about the approach. */
  summary?: RenderNode;
  steps: PlanStep[];
  /** `writing` while the steps come in, `ready` for an answer, `approved` once it started. */
  status?: "writing" | "ready" | "approved";
  /** The line next to the buttons, such as "About 10 minutes". */
  note?: RenderNode;
  onStart?: () => void;
  /** Shows Edit plan when set. */
  onEdit?: () => void;
  labels?: Partial<typeof LABELS>;
};
