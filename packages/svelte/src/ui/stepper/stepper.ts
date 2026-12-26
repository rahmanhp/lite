import type { Snippet } from "svelte";
import type { HTMLLiAttributes, HTMLOlAttributes } from "svelte/elements";
import { createContext } from "@/lib/context";

/** Every step but the first one draws the line in front of it. */
export const StepperContext = createContext<{ orientation: "horizontal" | "vertical"; next: () => number }>({
  orientation: "horizontal",
  next: () => 0,
});

export type StepStatus = "done" | "current" | "upcoming";

export type StepperProps = HTMLOlAttributes & { orientation?: "horizontal" | "vertical" };

export type StepProps = Omit<HTMLLiAttributes, "children"> & {
  status: StepStatus;
  /** The number shown while not done. */
  index: number;
  children: Snippet;
  /** Read after the label, such as "completed" (Done is otherwise shown only by the check). */
  statusLabel?: string;
};
