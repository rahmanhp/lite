/** @jsxImportSource preact */
import { monitorStrokeIcon, moonStrokeIcon, sunStrokeIcon } from "@liteds/icons";
import { useSyncExternalStore } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import { iconButtonVariants } from "../icon-button/icon-button";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/preact";
import { DARK, isTheme, LABELS, onSystemChange, type Theme, type ThemeToggleProps } from "./theme-toggle";

const SunStrokeIcon = createIcon(sunStrokeIcon);
const MoonStrokeIcon = createIcon(moonStrokeIcon);
const MonitorStrokeIcon = createIcon(monitorStrokeIcon);

const useSystemDark = () => useSyncExternalStore(onSystemChange, () => window.matchMedia?.(DARK).matches ?? false, () => false);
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

/** The toggle of an `.astro` page: `ThemeToggle` with `useTheme`. */
export function ThemeSwitch({ storageKey, onValueChange, ...props }: Omit<ThemeToggleProps, "value" | "onValueChange"> & { storageKey?: string; onValueChange?: (theme: Theme) => void }) {
  const [theme, setTheme] = useTheme(storageKey);
  return (
    <ThemeToggle
      value={theme}
      onValueChange={(next) => {
        setTheme(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}
