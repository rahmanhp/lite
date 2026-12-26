import {
  BasketballStrokeIcon,
  CakeStrokeIcon,
  CarSimpleStrokeIcon,
  HandWavingStrokeIcon,
  HeartStrokeIcon,
  LeafStrokeIcon,
  LightbulbStrokeIcon,
  SmileyStrokeIcon,
} from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { IconComponent } from "@/lib/node";
import type { EmojiGroup } from "../emoji-data";

export const LABELS = { search: "Search emoji", groups: "Groups", empty: "No emoji found", hint: "Pick an emoji", results: "Results" };

export const ICONS: Record<string, IconComponent> = {
  smileys: SmileyStrokeIcon,
  people: HandWavingStrokeIcon,
  nature: LeafStrokeIcon,
  food: CakeStrokeIcon,
  activities: BasketballStrokeIcon,
  travel: CarSimpleStrokeIcon,
  objects: LightbulbStrokeIcon,
  symbols: HeartStrokeIcon,
};

export const COLUMNS = 8;

export type EmojiPickerProps = Omit<HTMLAttributes<HTMLDivElement>, "onselect" | "children"> & {
  onSelect: (emoji: string) => void;
  /** Your own groups, or `EMOJI_GROUPS` with one of recent emoji in front. */
  groups?: EmojiGroup[];
  labels?: Partial<typeof LABELS>;
};
