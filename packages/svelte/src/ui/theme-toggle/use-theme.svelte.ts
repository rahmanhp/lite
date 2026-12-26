import type { Theme } from "./theme-toggle";

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "system";

/**
 * Keeps the theme of the page: it is saved in the browser and written to `<html data-theme>`, which the Lite tokens read.
 * System takes the attribute away, so the page follows the device. `<ThemeToggle bind:value={page.theme} />` with
 * `const page = useTheme()` is all it takes.
 */
export function useTheme(storageKey = "theme") {
  const read = () => {
    const now = document.documentElement.dataset.theme;
    return isTheme(now) ? now : "system";
  };
  let theme = $state<Theme>("system");
  $effect(() => {
    theme = read();
    // Any script may set the theme, so this watches the attribute itself.
    const observer = new MutationObserver(() => {
      theme = read();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  });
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
  return {
    get theme() {
      return theme;
    },
    set theme(next: Theme) {
      setTheme(next);
    },
  };
}
