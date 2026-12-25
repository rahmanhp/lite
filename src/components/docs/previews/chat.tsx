import type { CSSProperties, ReactNode } from "react";
import { WEB_PREVIEWS } from "./web";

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

/** Corners of each platform at the size of a tile, in the radius variables that the drawings read. */
const CORNERS: Record<string, CSSProperties> = {
  ios: { "--radius-sm": "0.375rem", "--radius-md": "0.625rem", "--radius-lg": "1rem" } as CSSProperties,
  macos: { "--radius-sm": "0.25rem", "--radius-md": "0.5rem", "--radius-lg": "0.625rem" } as CSSProperties,
  android: { "--radius-sm": "0.375rem", "--radius-md": "0.625rem", "--radius-lg": "1rem" } as CSSProperties,
  windows: { "--radius-sm": "0.125rem", "--radius-md": "0.25rem", "--radius-lg": "0.375rem" } as CSSProperties,
};

/** The drawings of the Web tiles, with the corners of the native kits. */
export const CHAT_PREVIEWS: Record<string, ReactNode> = Object.fromEntries(
  Object.entries(CORNERS).flatMap(([platform, corners]) =>
    CHAT.map((name) => [
      `${platform}/${name}`,
      <span key={name} className="flex w-48 max-w-full items-center justify-center" style={corners}>
        {WEB_PREVIEWS[`web/${name}`]}
      </span>,
    ]),
  ),
);
