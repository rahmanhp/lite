import { Component, input } from "@angular/core";
import { TiltCard } from "@/components/ui/tilt-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { pictures } from "./shared";

@Component({
  selector: "app-tilt-card-demo",
  imports: [Icon, TiltCard],
  host: { class: "contents" },
  template: `
    <div liteTiltCard [max]="max()" class="w-64 text-left">
      <img [src]="pictures[0].src" alt="" class="object-cover aspect-[4/3] w-full" />
      <div class="flex flex-col p-4">
        <p class="text-h6">{{ c.tilt.title }}</p>
        <p class="text-small text-fg-muted">{{ c.tilt.text }}</p>
      </div>
    </div>
  `,
})
export class TiltCardDemo {
  readonly max = input<number>();
  protected readonly c = c;
  protected readonly pictures = pictures;
}
