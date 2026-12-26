import type { HTMLAttributes } from "svelte/elements";

export type SpotlightCardProps = HTMLAttributes<HTMLDivElement> & {
  /** How wide the light is, in px. */
  size?: number;
};

export const LIGHT =
  "pointer-events-none absolute rounded-[inherit] opacity-0 transition-opacity duration-(--duration-slower) group-hover/spotlight:opacity-100 group-focus-within/spotlight:opacity-100";
