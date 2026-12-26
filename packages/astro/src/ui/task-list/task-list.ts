import type { Content } from "@/lib/content";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark/status-mark";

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
  details?: Content;
};
