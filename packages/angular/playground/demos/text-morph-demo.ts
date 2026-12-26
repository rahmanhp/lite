import { booleanAttribute, Component, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";
import { effectsDemo as c } from "@/content/effects-demo";

/** The demos that load a library (Motion, cobe). In a file of their own, so no other page pays for them. */
@Component({
  selector: "app-text-morph-demo",
  imports: [Button, TextMorph],
  host: { class: "contents" },
  template: `
    @if (button()) {
      <button liteButton (click)="next()" class="min-w-24">
        <span liteTextMorph>{{ c.morph[step()] }}</span>
      </button>
    } @else {
      <div class="flex flex-col items-center gap-6">
        <p liteTextMorph class="text-display-section-mobile sm:text-display-section-tablet">{{ c.morphLines[step()] }}</p>
        <button liteButton variant="secondary" size="sm" (click)="next()">{{ c.change }}</button>
      </div>
    }
  `,
})
export class TextMorphDemo {
  readonly button = input(false, { transform: booleanAttribute });
  protected readonly step = signal(0);
  protected next() {
    this.step.set((this.step() + 1) % 3);
  }
  protected readonly c = c;
}
