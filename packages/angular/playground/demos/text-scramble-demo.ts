import { booleanAttribute, Component, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { TextScramble } from "@/components/ui/text-scramble";
import { effectsDemo as c } from "@/content/effects-demo";

@Component({
  selector: "app-text-scramble-demo",
  imports: [Button, TextScramble],
  host: { class: "contents" },
  template: `
    @if (hover()) {
      <span liteTextScramble trigger="hover" class="cursor-default font-mono text-body text-fg">{{ c.scrambleHover }}</span>
    } @else {
      <div class="flex flex-col items-center gap-6">
        <p liteTextScramble class="text-center font-mono text-h3 text-fg">{{ c.scramble[step()] }}</p>
        <button liteButton variant="secondary" size="sm" (click)="step.set((step() + 1) % c.scramble.length)">{{ c.change }}</button>
      </div>
    }
  `,
})
export class TextScrambleDemo {
  readonly hover = input(false, { transform: booleanAttribute });
  protected readonly step = signal(0);
  protected readonly c = c;
}
