import { Component } from "@angular/core";
import { codeStrokeIcon, lightningStrokeIcon, shieldCheckStrokeIcon } from "@liteds/icons-angular";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";

const icons = [lightningStrokeIcon, shieldCheckStrokeIcon, codeStrokeIcon];

@Component({
  selector: "app-spotlight-card-demo",
  imports: [Icon, SpotlightCard],
  host: { class: "contents" },
  template: `
    <div class="grid w-full max-w-180 gap-4 sm:grid-cols-3">
      @for (item of c.spotlight; track item.title; let i = $index) {
        @let title = item.title; @let text = item.text;
        <div liteSpotlightCard class="text-left">
          <svg [liteIcon]="icons[i]" class="size-6 text-link"></svg>
          <div class="flex flex-col gap-1">
            <p class="text-h6">{{ title }}</p>
            <p class="text-small text-fg-muted">{{ text }}</p>
          </div>
        </div>
      }
    </div>
  `,
})
export class SpotlightCardDemo {
  protected readonly c = c;
  protected readonly icons = icons;
}
