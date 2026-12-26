import { Component } from "@angular/core";
import { effectsDemo as c } from "@/content/effects-demo";

/** A box to show a background in, with a title over it. */
@Component({
  selector: "app-stage",
  host: { class: "contents" },
  template: `
    <div class="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-bg p-6">
      <ng-content />
      <div class="relative flex max-w-80 flex-col gap-2 text-center">
        <p class="text-h3 text-fg">{{ c.background.title }}</p>
        <p class="text-small text-fg-muted">{{ c.background.text }}</p>
      </div>
    </div>
  `,
})
export class Stage {
  protected readonly c = c;
}
