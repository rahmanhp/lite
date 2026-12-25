import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The components for effects and landing pages that exist in the native packages. */
const EFFECTS = [
  "marquee",
  "bento-grid",
  "text-reveal",
  "text-shimmer",
  "text-scramble",
  "text-morph",
  "typewriter",
  "gradient-text",
  "blur-fade",
  "animated-list",
  "animated-beam",
  "border-beam",
  "spotlight-card",
  "tilt-card",
  "magnetic-button",
  "shimmer-button",
  "dot-pattern",
  "grid-pattern",
  "particles",
  "confetti",
  "globe",
  "progressive-blur",
  "testimonial-card",
  "orbiting-circles",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const EFFECT_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(EFFECTS);
