import { booleanAttribute, Component, computed, input, model, type Signal } from "@angular/core";
import { monitorStrokeIcon, moonStrokeIcon, sunStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { external } from "@/lib/reactive";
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

const useSystemDark = () => external(onSystemChange, () => window.matchMedia?.(DARK).matches ?? false, false);

const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark" || value === "system";

/**
 * Keeps the theme of the page: it is saved in the browser and written to `<html data-theme>`, which the Lite tokens read.
 * System takes the attribute away, so the page follows the device.
 */
export function useTheme(storageKey = "theme"): Signal<Theme> & { set: (next: Theme) => void } {
  const theme = external<Theme>(
    (notify) => {
      const observer = new MutationObserver(notify);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => observer.disconnect();
    },
    () => {
      const now = document.documentElement.dataset["theme"];
      return isTheme(now) ? now : "system";
    },
    "system",
  );
  const setTheme = (next: Theme) => {
    // No transitions for this one change, or every hover color on the page would fade over on its own.
    const still = document.createElement("style");
    still.textContent = "*,*::before,*::after{transition:none!important}";
    document.head.append(still);
    if (next === "system") delete document.documentElement.dataset["theme"];
    else document.documentElement.dataset["theme"] = next;
    requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
    try {
      if (next === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };
  // `theme()` is the theme, `theme.set("dark")` changes the page: `[value]="theme()" (valueChange)="theme.set($event)"`.
  return Object.assign(
    computed(() => theme()),
    { set: setTheme },
  );
}

const options = [
  ["light", sunStrokeIcon],
  ["dark", moonStrokeIcon],
  ["system", monitorStrokeIcon],
] as const;

const icon = "col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-(--duration-spring-snappy) ease-spring-snappy";

const away = "scale-50 opacity-0";

/**
 * Switches between Light and Dark. The segmented one also has System, which follows the device. Use it with `useTheme`,
 * or with a theme you keep yourself.
 */
@Component({
  selector: "lite-theme-toggle",
  imports: [Icon, ToggleGroup, ToggleGroupItem],
  host: { style: "display: contents" },
  template: `
    @if (variant() === "segmented") {
      <div
        liteToggleGroup
        type="single"
        [size]="size()"
        [aria-label]="l().theme"
        [value]="value()"
        (valueChange)="$event ? value.set($any($event)) : null"
        [class]="userClass()"
      >
        @for (item of options; track item[0]) {
          @let theme = item[0]; @let icon = item[1];
          <button liteToggleGroupItem [value]="theme" [aria-label]="showLabels() ? undefined : l()[theme]">
            <svg [liteIcon]="icon"></svg>
            @if (showLabels()) {
              {{ l()[theme] }}
            }
          </button>
        }
      </div>
    } @else {
      <button
        type="button"
        data-slot="theme-toggle"
        [attr.aria-label]="dark() ? l().toLight : l().toDark"
        (click)="value.set(dark() ? 'light' : 'dark')"
        [class]="cn(iconButtonVariants({ variant: 'ghost', size: size() }), userClass())"
      >
        <span aria-hidden="true" class="grid">
          <svg [liteIcon]="sunStrokeIcon" [class]="cn(spin, !dark() && 'rotate-90 ' + away)"></svg>
          <svg [liteIcon]="moonStrokeIcon" [class]="cn(spin, dark() && '-rotate-90 ' + away)"></svg>
        </span>
      </button>
    }
  `,
})
export class ThemeToggle {
  readonly value = model.required<Theme>();
  /** One button that switches between Light and Dark, or three choices next to each other. */
  readonly variant = input<"button" | "segmented">("button");
  /** In the segmented one: the names next to the icons. */
  readonly showLabels = input(false, { transform: booleanAttribute });
  readonly size = input<"sm" | "md" | "lg">("md");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly systemDark = useSystemDark();
  protected readonly dark = computed(() => (this.value() === "system" ? this.systemDark() : this.value() === "dark"));
  readonly userClass = input("", { alias: "class" });
  protected readonly options = options;
  protected readonly cn = cn;
  protected readonly iconButtonVariants = iconButtonVariants;
  protected readonly sunStrokeIcon = sunStrokeIcon;
  protected readonly spin = icon;
  protected readonly away = away;
  protected readonly moonStrokeIcon = moonStrokeIcon;
}
