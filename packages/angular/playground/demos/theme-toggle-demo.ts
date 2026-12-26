import { booleanAttribute, Component, input } from "@angular/core";
import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";
import { THEME_KEY } from "../../../../src/lib/theme";

/** The real theme of this site, kept under the same key as the button in the header. */
@Component({
  selector: "app-theme-toggle-demo",
  imports: [ThemeToggle],
  host: { class: "contents" },
  template: ` <lite-theme-toggle [variant]="variant()" [showLabels]="showLabels()" [(value)]="theme"></lite-theme-toggle> `,
})
export class ThemeToggleDemo {
  readonly variant = input<"button" | "segmented">("button");
  readonly showLabels = input(false, { transform: booleanAttribute });
  protected readonly theme = useTheme(THEME_KEY);
}
