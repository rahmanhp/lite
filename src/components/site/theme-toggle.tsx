"use client";

import { MoonIcon, SunIcon } from "lite-icons-react";
import { iconButtonVariants } from "@/components/ui/icon-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";

/** Storage key of the theme picked in the header; with none saved, Light and Dark follow the system. */
export const THEME_KEY = "liteds:theme";

/** Runs before the first paint (inline in <head>) so a saved theme never flashes the other one. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function currentTheme() {
  const saved = document.documentElement.dataset.theme;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Figma `Site / Header` Theme button: a moon in Light, a sun in Dark. The icon and the name switch with CSS (the `dark`
 * variant), so the server render is right for both themes and nothing flashes on hydration.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const toggle = () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };

  return (
    <button type="button" onClick={toggle} className={cn(iconButtonVariants({ variant: "ghost", size: "md" }), "[&_svg]:size-5", className)}>
      <MoonIcon aria-hidden="true" className="dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">{copy.site.theme.toDark}</span>
      <span className="sr-only hidden dark:inline">{copy.site.theme.toLight}</span>
    </button>
  );
}
