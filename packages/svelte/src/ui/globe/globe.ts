import type { HTMLAttributes } from "svelte/elements";

export type GlobeMarker = {
  /** Latitude and longitude, such as [-6.2, 106.8] for Jakarta. */
  location: [number, number];
  /** 0.03 is small, 0.1 is large. */
  size?: number;
};

export type GlobeArc = { from: [number, number]; to: [number, number] };

export type GlobeProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "ref"> & {
  /** What the globe shows, for screen readers: “Our offices in Jakarta, Berlin and Austin”. */
  "aria-label": string;
  markers?: readonly GlobeMarker[];
  arcs?: readonly GlobeArc[];
  /** Turns by itself. 0 stands still. */
  speed?: number;
  /** The longitude that faces people at first. */
  longitude?: number;
};

export const share = (color: [number, number, number]) => color.map((n) => n / 255) as [number, number, number];

export const NONE: never[] = [];

export function hasWebGL() {
  const probe = document.createElement("canvas");
  return Boolean(probe.getContext?.("webgl2") ?? probe.getContext?.("webgl"));
}
