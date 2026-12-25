import type { CSSProperties, ReactNode } from "react";
import { WEB_PREVIEWS } from "./web";
import { WEB_AGENT_PREVIEWS } from "./web-agents";
import { WEB_EFFECTS_PREVIEWS } from "./web-effects";
import { WEB_NAVIGATION_PREVIEWS } from "./web-navigation";

const WEB: Record<string, ReactNode> = {
  ...WEB_PREVIEWS,
  ...WEB_AGENT_PREVIEWS,
  ...WEB_NAVIGATION_PREVIEWS,
  ...WEB_EFFECTS_PREVIEWS,
};

/** Corners of each platform at the size of a tile, in the radius variables that the drawings read. */
const CORNERS: Record<string, CSSProperties> = {
  ios: { "--radius-sm": "0.375rem", "--radius-md": "0.625rem", "--radius-lg": "1rem" } as CSSProperties,
  macos: { "--radius-sm": "0.25rem", "--radius-md": "0.5rem", "--radius-lg": "0.625rem" } as CSSProperties,
  android: { "--radius-sm": "0.375rem", "--radius-md": "0.625rem", "--radius-lg": "1rem" } as CSSProperties,
  windows: { "--radius-sm": "0.125rem", "--radius-md": "0.25rem", "--radius-lg": "0.375rem" } as CSSProperties,
};

/** The drawings of the Web tiles with the corners of the native kits, for components that look the same on every platform. */
export const onEveryPlatform = (names: readonly string[]): Record<string, ReactNode> =>
  Object.fromEntries(
    Object.entries(CORNERS).flatMap(([platform, corners]) =>
      names.map((name) => [
        `${platform}/${name}`,
        <span key={name} className="flex w-48 max-w-full items-center justify-center" style={corners}>
          {WEB[`web/${name}`]}
        </span>,
      ]),
    ),
  );
