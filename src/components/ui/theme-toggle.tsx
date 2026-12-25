"use client";

import { MonitorStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { iconButtonVariants } from "./icon-button";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

export type Theme = "light" | "dark" | "system";

const LABELS = {
  theme: "Theme",
  light: "Light",
  dark: "Dark",
  system: "System",
  toLight: "Switch to light",
  toDark: "Switch to dark",
};

const DARK = "(prefers-color-scheme: dark)";
function onSystemChange(notify: () => void) {
  const media = window.matchMedia?.(DARK);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
const useSystemDark = () => useSyncExternalStore(onSystemChange, () => window.matchMedia?.(DARK).matches ?? false, () => false);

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

/**
 * Switches between Light and Dark. The segmented one also has System, which follows the device. Use it with `useTheme`,
 * or with a theme you keep yourself.
 */
export function ThemeToggle({ value, onValueChange, variant = "button", showLabels = false, size = "md", labels, className }: ThemeToggleProps) {
  const l = { ...LABELS, ...labels };
  const systemDark = useSystemDark();
  if (variant === "segmented") {
    const options = [
      ["light", SunStrokeIcon],
      ["dark", MoonStrokeIcon],
      ["system", MonitorStrokeIcon],
    ] as const;
    return (
      <ToggleGroup
        type="single"
        size={size}
        aria-label={l.theme}
        value={value}
        onValueChange={(next) => next && onValueChange(next as Theme)}
        className={className}
      >
        {options.map(([theme, Icon]) => (
          <ToggleGroupItem key={theme} value={theme} aria-label={showLabels ? undefined : l[theme]}>
            <Icon aria-hidden="true" />
            {showLabels && l[theme]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    );
  }
  const dark = value === "system" ? systemDark : value === "dark";
  const icon = "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-(--duration-spring-snappy) ease-spring-snappy";
  const away = "scale-50 opacity-0";
  return (
    <button
      type="button"
      data-slot="theme-toggle"
      aria-label={dark ? l.toLight : l.toDark}
      onClick={() => onValueChange(dark ? "light" : "dark")}
      className={cn(iconButtonVariants({ variant: "ghost", size }), className)}
    >
      <span aria-hidden="true" className="grid">
        <SunStrokeIcon className={cn(icon, !dark && `rotate-90 ${away}`)} />
        <MoonStrokeIcon className={cn(icon, dark && `-rotate-90 ${away}`)} />
      </span>
    </button>
  );
}

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "system";

/**
 * Keeps the theme of the page: it is saved in the browser and written to `<html data-theme>`, which the Lite tokens read.
 * System takes the attribute away, so the page follows the device.
 */
export function useTheme(storageKey = "theme") {
  const theme = useSyncExternalStore<Theme>(
    // Any script may set the theme, so this watches the attribute itself.
    (notify) => {
      const observer = new MutationObserver(notify);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => observer.disconnect();
    },
    () => {
      const now = document.documentElement.dataset.theme;
      return isTheme(now) ? now : "system";
    },
    () => "system",
  );
  const setTheme = (next: Theme) => {
    // No transitions for this one change, or every hover color on the page would fade over on its own.
    const still = document.createElement("style");
    still.textContent = "*,*::before,*::after{transition:none!important}";
    document.head.append(still);
    if (next === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
    try {
      if (next === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };
  return [theme, setTheme] as const;
}
