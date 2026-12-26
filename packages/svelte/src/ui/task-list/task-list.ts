import { Collapsible as CollapsiblePrimitive } from "bits-ui";
import type { RenderNode } from "@/lib/node";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark";

export const LABELS = {
  title: "Tasks",
  count: (done: number, total: number) => `${done} of ${total}`,
  progress: (done: number, total: number) => `${done} of ${total} tasks done`,
  status: WORK_STATUS_LABELS,
};

export type TaskItem = {
  id: string;
  title: string;
  status?: WorkStatus;
  /** One line under the title: what it is doing now, or why it stopped. */
  details?: RenderNode;
};

export type TaskListProps = Omit<CollapsiblePrimitive.RootProps, "children" | "title"> & {
  title?: string;
  tasks: TaskItem[];
  /** Open at first. Closed, only the task that runs now shows. */
  defaultOpen?: boolean;
  labels?: Partial<typeof LABELS>;
};
