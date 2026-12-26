import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** Navigation, overlays and feedback, which look the same on every platform but for their corners. */
const NAVIGATION = [
  "tree-view",
  "dock",
  "page-header",
  "lightbox",
  "coachmark",
  "notification-center",
  "speed-dial",
  "action-bar",
  "floating-toolbar",
  "morphing-dialog",
  "image-cropper",
  "hold-to-confirm",
  "swipe-to-confirm",
  "swipe-row",
  "usage-meter",
  "countdown",
  "status-indicator",
  "scroll-progress",
  "filter-builder",
  "theme-toggle",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const NAVIGATION_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(NAVIGATION);
