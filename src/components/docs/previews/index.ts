import type { ReactNode } from "react";
import { ANDROID_PREVIEWS } from "./android";
import { IOS_PREVIEWS } from "./ios";
import { MACOS_PREVIEWS } from "./macos";
import { WEB_PREVIEWS } from "./web";
import { WINDOWS_PREVIEWS } from "./windows";

/** Every tile preview, keyed `<platform>/<component>` as the Components MDX pages name them. */
export const PREVIEWS: Record<string, ReactNode> = {
  ...WEB_PREVIEWS,
  ...IOS_PREVIEWS,
  ...MACOS_PREVIEWS,
  ...ANDROID_PREVIEWS,
  ...WINDOWS_PREVIEWS,
};
