import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The AI chat components, which look the same on every platform but for their corners. */
const CHAT = [
  "prompt-input",
  "message",
  "conversation",
  "conversation-list",
  "message-actions",
  "branch-switcher",
  "typing-indicator",
  "suggestions",
  "reasoning",
  "tool-call",
  "approval",
  "clarifying-question",
  "sources",
  "attachment",
  "model-picker",
  "context-meter",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const CHAT_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(CHAT);
