import { Component } from "@angular/core";
import { codeStrokeIcon, colorPaletteStrokeIcon, wheelchairStrokeIcon } from "@liteds/icons-angular";
import { Card } from "@/components/ui/card";
import { Icon } from "@/lib/icon";

/** Example content: replace it with your own. */
const content = {
  items: [
    { title: "Themes built in", text: "Light and Dark from one set of tokens." },
    { title: "Accessible", text: "AA contrast and keyboard support." },
    { title: "Copy the code", text: "Own every component you use." },
  ],
} as const;

const ICONS = [colorPaletteStrokeIcon, wheelchairStrokeIcon, codeStrokeIcon];

@Component({
  selector: "app-feature-grid",
  imports: [Card, Icon],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <ul class="grid gap-4 @sm:grid-cols-3">
        @for (item of content.items; track item.title; let i = $index) {
          <li>
            <div liteCard class="h-full gap-2">
              <span class="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-link">
                <svg [liteIcon]="ICONS[i]" class="size-5"></svg>
              </span>
              <h3 class="text-body font-semibold">{{ item.title }}</h3>
              <p class="text-small text-fg-muted">{{ item.text }}</p>
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class FeatureGrid {
  protected readonly content = content;
  protected readonly ICONS = ICONS;
}
