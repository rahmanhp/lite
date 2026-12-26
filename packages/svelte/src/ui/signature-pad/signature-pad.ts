import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  mode: "How to sign",
  draw: "Draw",
  type: "Type",
  hint: "Sign here",
  name: "Your full name",
  pad: "Signature",
  signed: "Signature, signed",
  undo: "Undo",
  clear: "Clear",
};

export type SignaturePadProps = Omit<HTMLAttributes<HTMLDivElement>, "onchange" | "children" | "defaultValue"> & {
  /** Called with the signature as an SVG, or `null` once it is empty. */
  onValueChange?: (svg: string | null) => void;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** The pad draws in these units and scales to any width, so a signature stays whole when the window changes. */
export const WIDTH = 600;

export const HEIGHT = 200;

export type Point = [number, number];

/** A smooth line through the points: each one bends the curve to the middle of the next. */
export function toPath(points: Point[]) {
  const [first, ...rest] = points;
  // A dot, as on an i, is a line with no length and round ends.
  if (rest.length === 0) return `M${first[0]} ${first[1]}h.1`;
  let path = `M${first[0]} ${first[1]}`;
  points.slice(1, -1).forEach(([x, y], i) => {
    const [nextX, nextY] = points[i + 2];
    path += `Q${x} ${y} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
  });
  const [x, y] = points[points.length - 1];
  return `${path}L${x} ${y}`;
}

export const LETTERS = "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', cursive";

export const svg = (inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">${inside}</svg>`;

export const safe = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export const sizeOf = (name: string) => Math.min(72, 1000 / Math.max(name.length, 1));
