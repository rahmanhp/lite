import type { HTMLAttributes } from "svelte/elements";
import { type PersonColor, personColors } from "../data-utils";

export type LiveCursor = {
  id: string;
  name: string;
  /** From 0 to 100, so a cursor is at the same place on every screen. */
  x: number;
  y: number;
  color?: PersonColor;
  /** A short message next to the cursor, in place of the name. */
  message?: string;
};

export type LiveCursorsProps = Omit<HTMLAttributes<HTMLDivElement>, "onpointermove"> & {
  /** The cursors of the others. */
  cursors: LiveCursor[];
  /** Where this person points, from 0 to 100, or `null` when they leave. Send it to the others, about ten times a second. */
  onMove?: (point: { x: number; y: number } | null) => void;
};

export const COLORS = Object.keys(personColors) as PersonColor[];

export const round = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
