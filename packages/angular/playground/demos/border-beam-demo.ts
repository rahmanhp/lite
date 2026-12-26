import { booleanAttribute, Component, input } from "@angular/core";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { effectsDemo as c } from "@/content/effects-demo";

const p = c.borderBeam;

@Component({
  selector: "app-border-beam-demo",
  imports: [BorderBeam, Button],
  host: { class: "contents" },
  template: `
    <div class="relative flex w-full max-w-72 flex-col gap-4 rounded-xl border border-line bg-bg p-6 text-left text-fg">
      <span liteBorderBeam></span>
      @if (double()) {
        <span liteBorderBeam [offset]="3" class="text-info"></span>
      }
      <p class="text-h5">{{ p.title }}</p>
      <p class="flex items-baseline gap-1.5">
        <span class="text-h1">{{ p.price }}</span>
        <span class="text-small text-fg-muted">{{ p.unit }}</span>
      </p>
      <p class="text-small text-fg-muted">{{ p.text }}</p>
      <button liteButton>{{ p.action }}</button>
    </div>
  `,
})
export class BorderBeamDemo {
  readonly double = input(false, { transform: booleanAttribute });
  protected readonly p = p;
}
