export type Theme = "light" | "dark" | "system";

export const LABELS = {
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "System",
  toLight: "Switch to light",
  toDark: "Switch to dark",
};

export type ThemeToggleProps = {
  value: Theme;
  onValueChange?: (theme: Theme) => void;
  /** One button that switches between Light and Dark, or three choices next to each other. */
  variant?: "button" | "segmented";
  /** In the segmented one: the names next to the icons. */
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
  class?: string;
};
