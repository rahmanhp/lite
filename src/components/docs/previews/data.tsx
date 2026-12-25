import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The components for data and collaboration, which look the same on every platform but for their corners. */
const DATA = [
  "timeline",
  "carousel",
  "sortable-list",
  "rolling-number",
  "image-compare",
  "key-value-list",
  "comparison-table",
  "json-viewer",
  "audio-player",
  "video-player",
  "event-calendar",
  "gantt",
  "kanban",
  "org-chart",
  "leaderboard",
  "file-manager",
  "editable-grid",
  "swipe-deck",
  "comment-thread",
  "activity-feed",
  "reaction-bar",
  "presence-bar",
  "live-cursors",
  "version-history",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const DATA_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(DATA);
