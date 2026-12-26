import type { HTMLAttributes } from "svelte/elements";
import type { DataTone } from "../data-utils";

export const LABELS = {
  chart: "Schedule",
  tasks: "Tasks",
  zoom: "Zoom",
  day: "Days",
  week: "Weeks",
  month: "Months",
  today: "Today",
  bar: "{name}, {start} to {end}",
  progress: "{percent}% done",
  after: "after {names}",
  help: "Arrow keys move the task by a day. With Shift, they change its end.",
  moved: "{name}, {start} to {end}",
};

export type GanttZoom = "day" | "week" | "month";

export type GanttTask = {
  id: string;
  name: string;
  /** First and last day, such as "2026-12-25". */
  start: string;
  end: string;
  tone?: DataTone;
  /** From 0 to 100. */
  progress?: number;
  /** Ids of the tasks that must be done first. A line runs from each of them. */
  after?: string[];
  /** Tasks with the same group sit under one heading. */
  group?: string;
  /** One day that matters, drawn as a diamond. */
  milestone?: boolean;
};

export type GanttProps = Omit<HTMLAttributes<HTMLElement>, "children" | "onchange"> & {
  tasks?: GanttTask[];
  defaultTasks?: GanttTask[];
  /** Lets people move tasks and change their end, with the mouse or the keys. */
  onTasksChange?: (tasks: GanttTask[]) => void;
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  onTaskSelect?: (task: GanttTask) => void;
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server. */
  today?: string;
  /** Tasks can't be moved. */
  readOnly?: boolean;
  locale?: string;
  labels?: Partial<typeof LABELS>;
};

export const DAY = { day: 40, week: 16, month: 5 };

export const ROW = 44;
