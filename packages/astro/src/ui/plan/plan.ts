import type { Content } from "@/lib/content";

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
  details?: Content;
};
