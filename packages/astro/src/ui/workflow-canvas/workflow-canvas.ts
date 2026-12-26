import type { Content } from "@/lib/content";
import { WORK_STATUS_LABELS, type WorkStatus } from "../status-mark/status-mark";

export const LABELS = {
  canvas: "Workflow",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Show everything",
  status: WORK_STATUS_LABELS,
  /** Read after a step, so the lines are clear without seeing them. */
  next: (names: string[]) => `leads to ${names.join(" and ")}`,
  /** How to use a step with a keyboard. */
  hint: "Press Enter to choose this step.",
  moveHint: "Press Enter to choose this step, then use the arrow keys to move it.",
};
export type WorkflowStep = {
  id: string;
  title: string;
  /** The kind of step, or what it does now. */
  details?: string;
  icon?: Content;
  status?: WorkStatus;
  /** Place on the canvas. Steps are laid out from the first to the last when no step has one. */
  position?: { x: number; y: number };
};
export type WorkflowLink = { from: string; to: string; /** A condition, such as "Approved". */ label?: string };
export const WIDTH = 208;
export const HEIGHT = 64;
/** Columns by the longest way from a first step; inside a column, each step sits near the steps it comes from. */
export function layout(steps: WorkflowStep[], links: WorkflowLink[], down: boolean) {
  const rank = new Map(steps.map((step) => [step.id, 0]));
  // At most one round per step, so a loop in the workflow cannot run forever.
  for (let round = 0; round < steps.length; round += 1) {
    let changed = false;
    for (const { from, to } of links) {
      const next = (rank.get(from) ?? 0) + 1;
      if (rank.has(from) && rank.has(to) && next < steps.length && next > (rank.get(to) ?? 0)) {
        rank.set(to, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const columns: string[][] = [];
  for (const { id } of steps) (columns[rank.get(id) ?? 0] ??= []).push(id);
  const place = new Map<string, number>();
  const spots = new Map<string, { x: number; y: number }>();
  const across = down ? WIDTH + 32 : HEIGHT + 32;
  const along = down ? HEIGHT + 56 : WIDTH + 64;
  columns.filter(Boolean).forEach((column, i) => {
    const pull = (id: string) => {
      const before = links.filter((link) => link.to === id && place.has(link.from)).map((link) => place.get(link.from) ?? 0);
      return before.length ? before.reduce((sum, at) => sum + at, 0) / before.length : 0;
    };
    const sorted = column.map((id, k) => ({ id, k, pull: pull(id) })).sort((a, b) => a.pull - b.pull || a.k - b.k);
    sorted.forEach(({ id }, k) => {
      const at = (k - (sorted.length - 1) / 2) * across;
      place.set(id, at);
      spots.set(id, down ? { x: at, y: i * along } : { x: i * along, y: at });
    });
  });
  return spots;
}
export const FIT = { padding: "16px", maxZoom: 1 } as const;
export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

type Point = { x: number; y: number };
/** The line between two steps: straight parts with round corners, out of one side and into the other. */
export function route(from: Point, to: Point, down: boolean) {
  // Worked out for "right"; for "down" the two directions change places.
  const turn = ({ x, y }: Point) => (down ? { x: y, y: x } : { x, y });
  const [s, t] = [turn(from), turn(to)];
  const out = 20;
  const middle = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 };
  const ahead = t.x - s.x >= out * 2;
  const points = ahead
    ? [s, { x: middle.x, y: s.y }, { x: middle.x, y: t.y }, t]
    : [s, { x: s.x + out, y: s.y }, { x: s.x + out, y: middle.y }, { x: t.x - out, y: middle.y }, { x: t.x - out, y: t.y }, t];
  const path = points.map(turn);
  const write = ({ x, y }: Point) => `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`;
  let d = `M ${write(path[0])}`;
  for (let i = 1; i < path.length - 1; i += 1) {
    const [before, corner, after] = [path[i - 1], path[i], path[i + 1]];
    const toward = (point: Point) => {
      const length = Math.hypot(point.x - corner.x, point.y - corner.y) || 1;
      const round = Math.min(5, length / 2);
      return { x: corner.x + ((point.x - corner.x) / length) * round, y: corner.y + ((point.y - corner.y) / length) * round };
    };
    d += ` L ${write(toward(before))} Q ${write(corner)} ${write(toward(after))}`;
  }
  return { d: `${d} L ${write(path[path.length - 1])}`, label: turn(middle) };
}

/** The place and the zoom at which every step can be seen. */
export function fitTo(spots: Point[], width: number, height: number) {
  const pad = 16;
  const left = Math.min(...spots.map((spot) => spot.x));
  const top = Math.min(...spots.map((spot) => spot.y));
  const right = Math.max(...spots.map((spot) => spot.x + WIDTH));
  const bottom = Math.max(...spots.map((spot) => spot.y + HEIGHT));
  const zoom = clampZoom(Math.min(1, (width - pad * 2) / (right - left), (height - pad * 2) / (bottom - top)));
  return { x: (width - (left + right) * zoom) / 2, y: (height - (top + bottom) * zoom) / 2, zoom };
}
export const clampZoom = (zoom: number) => Math.min(1.5, Math.max(0.3, zoom));
