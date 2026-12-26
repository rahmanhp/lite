import { Component, input, linkedSignal } from "@angular/core";
import { type Theme, ThemeToggle } from "@/components/ui/theme-toggle";

/** Shows one theme without touching the site. */
@Component({
  selector: "app-theme-toggle-still",
  imports: [ThemeToggle],
  host: { class: "contents" },
  template: ` <lite-theme-toggle [(value)]="theme" variant="segmented"></lite-theme-toggle> `,
})
export class ThemeToggleStill {
  readonly value = input.required<Theme>();
  protected readonly theme = linkedSignal<"dark" | "light" | "system">(() => this.value());
}
