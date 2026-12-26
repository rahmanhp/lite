import { Collapsible as CollapsiblePrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";

export const LABELS = { input: "Input", output: "Output", retry: "Try again" };

export type ToolCallProps = Omit<CollapsiblePrimitive.RootProps, "children"> & {
  /** What the tool does, for people: a verb and an object, such as "Search files". */
  name: string;
  status?: "running" | "done" | "error";
  /** One line: what it is doing, what came out, or what went wrong. */
  details?: string;
  /** The exact data, shown when it is open. Objects are written as JSON. */
  input?: string | object;
  output?: string | object;
  /** Icon of the tool. A wrench when left out. */
  icon?: RenderNode;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
};
