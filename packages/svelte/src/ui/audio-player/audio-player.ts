import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import { MEDIA_LABELS } from "../media-controls";

export const SKIP = 10;

export type AudioPlayerProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> & {
  src: string;
  title: string;
  /** Who made it, or the name of the show. */
  artist?: string;
  /** A picture. Without one there is a note. */
  cover?: RenderNode;
  /** The shape of the sound, from 0 to 1, drawn in place of the bar. */
  peaks?: number[];
  /** `compact` is one row, for a voice message or a list. */
  size?: "default" | "compact";
  preload?: "none" | "metadata" | "auto";
  labels?: Partial<typeof MEDIA_LABELS>;
};
