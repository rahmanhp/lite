export type GlobeMarker = {
  /** Latitude and longitude, such as [-6.2, 106.8] for Jakarta. */
  location: [number, number];
  /** 0.03 is small, 0.1 is large. */
  size?: number;
};

export type GlobeArc = { from: [number, number]; to: [number, number] };

export const share = (color: [number, number, number]) => color.map((n) => n / 255) as [number, number, number];

export const NONE: never[] = [];

export function hasWebGL() {
  const probe = document.createElement("canvas");
  return Boolean(probe.getContext?.("webgl2") ?? probe.getContext?.("webgl"));
}
