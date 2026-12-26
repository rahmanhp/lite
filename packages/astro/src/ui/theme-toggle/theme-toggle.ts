export type Theme = "light" | "dark" | "system";
export const LABELS = {
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "System",
  toLight: "Switch to light",
  toDark: "Switch to dark",
};
export const DARK = "(prefers-color-scheme: dark)";
export function onSystemChange(notify: () => void) {
  const media = window.matchMedia?.(DARK);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
export type ThemeToggleProps = {
  value: Theme;
  onValueChange: (theme: Theme) => void;
  /** One button that switches between Light and Dark, or three choices next to each other. */
  variant?: "button" | "segmented";
  /** In the segmented one: the names next to the icons. */
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
  className?: string;
};
export const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "system";
