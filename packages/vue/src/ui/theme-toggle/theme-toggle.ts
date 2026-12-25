import { computed } from "vue";
import { useExternal } from "@/lib/external";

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

export const useSystemDark = () => useExternal(onSystemChange, () => window.matchMedia?.(DARK).matches ?? false, false);

export const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "system";

/**
 * Keeps the theme of the page: it is saved in the browser and written to `<html data-theme>`, which the Lite tokens read.
 * System takes the attribute away, so the page follows the device.
 */
export function useTheme(storageKey = "theme") {
  const theme = useExternal<Theme>(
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
    "system",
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
  // Use it as `v-model`: reading gives the theme, writing changes the page.
  return computed<Theme>({ get: () => theme.value, set: setTheme });
}
