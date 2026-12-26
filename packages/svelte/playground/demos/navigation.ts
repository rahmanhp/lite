import { FolderStrokeIcon, GearStrokeIcon, HomeStrokeIcon, UsersStrokeIcon } from "@liteds/icons-svelte";
import { preview as copy } from "@/content/preview";

export const s = copy.sections;

export const TAB_KEYS = ["overview", "activity", "settings"] as const;

export const STEP_KEYS = ["account", "shipping", "payment", "review"] as const;

export const SIDEBAR = [
  ["home", HomeStrokeIcon],
  ["projects", FolderStrokeIcon],
  ["team", UsersStrokeIcon],
  ["settings", GearStrokeIcon],
] as const;
