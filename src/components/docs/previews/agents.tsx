import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The components for AI agents and media, which look the same on every platform but for their corners. */
const AGENTS = [
  "plan",
  "task-list",
  "checkpoint",
  "queue",
  "agent-card",
  "subagent-tree",
  "run-timeline",
  "artifact-panel",
  "diff-viewer",
  "terminal",
  "stack-trace",
  "test-results",
  "web-preview",
  "voice-input",
  "voice-orb",
  "transcript",
  "image-generation",
  "workflow-canvas",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const AGENT_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(AGENTS);
