import type { DataTone } from "../data-utils/data-utils";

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
export const DAY = { day: 40, week: 16, month: 5 };
export const ROW = 44;
