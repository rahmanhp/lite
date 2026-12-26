import { Component, input, signal } from "@angular/core";
import { fill } from "@/components/ui/input-utils";
import { SpeedDial } from "@/components/ui/speed-dial";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { DIAL_ICONS } from "./shared";

@Component({
  selector: "app-speed-dial-demo",
  imports: [SpeedDial],
  host: { class: "contents" },
  template: `
    <div [class]="cn('flex w-full max-w-80 flex-col items-end gap-4', side() === 'top' ? 'min-h-60 justify-end' : '')">
      <button liteSpeedDial [aria-label]="c.speedDial.label" [side]="side()" [actions]="c.speedDial.actions.map(run)"></button>
      <div class="min-h-5 self-center">
        <p role="status" class="text-center text-small text-fg-muted">
          @if (last()) {
            {{ fill(c.speedDial.last, { name: last() }) }}
          }
        </p>
      </div>
    </div>
  `,
})
export class SpeedDialDemo {
  readonly side = input<"left" | "top">("top");
  protected readonly last = signal("");
  protected readonly run = (label: string, i: number) => {
    return { label, icon: { icon: DIAL_ICONS[i] }, onSelect: () => this.last.set(label) };
  };
  protected readonly cn = cn;
  protected readonly c = c;
  protected readonly fill = fill;
}
