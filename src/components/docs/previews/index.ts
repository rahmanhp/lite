import type { ReactNode } from "react";
import { AGENT_PREVIEWS } from "./agents";
import { ANDROID_PREVIEWS } from "./android";
import { CHART_PREVIEWS } from "./charts";
import { CHAT_PREVIEWS } from "./chat";
import { DATA_PREVIEWS } from "./data";
import { EFFECT_PREVIEWS } from "./effects";
import { INPUT_PREVIEWS } from "./inputs";
import { IOS_PREVIEWS } from "./ios";
import { MACOS_PREVIEWS } from "./macos";
import { NAVIGATION_PREVIEWS } from "./navigation";
import { WEB_PREVIEWS } from "./web";
import { WEB_AGENT_PREVIEWS } from "./web-agents";
import { WEB_EFFECTS_PREVIEWS } from "./web-effects";
import { WEB_NAVIGATION_PREVIEWS } from "./web-navigation";
import { WINDOWS_PREVIEWS } from "./windows";

/** Every tile preview, keyed `<platform>/<component>` as the Components MDX pages name them. */
export const PREVIEWS: Record<string, ReactNode> = {
  ...WEB_PREVIEWS,
  ...WEB_AGENT_PREVIEWS,
  ...WEB_NAVIGATION_PREVIEWS,
  ...WEB_EFFECTS_PREVIEWS,
  ...INPUT_PREVIEWS,
  ...NAVIGATION_PREVIEWS,
  ...IOS_PREVIEWS,
  ...MACOS_PREVIEWS,
  ...ANDROID_PREVIEWS,
  ...WINDOWS_PREVIEWS,
  ...CHAT_PREVIEWS,
  ...AGENT_PREVIEWS,
  ...DATA_PREVIEWS,
  ...CHART_PREVIEWS,
  ...EFFECT_PREVIEWS,
};
