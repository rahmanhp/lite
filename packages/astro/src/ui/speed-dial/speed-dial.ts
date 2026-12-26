import type { Content } from "@/lib/content";

export type SpeedDialAction = {
  label: string;
  icon: Content;
  /** From Preact only. An `.astro` page listens for `liteds:select`. */
  onSelect?: () => void;
  disabled?: boolean;
};
