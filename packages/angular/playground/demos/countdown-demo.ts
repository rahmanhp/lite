import { afterRenderEffect, booleanAttribute, Component, input, signal } from "@angular/core";
import { bellStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/ui/countdown";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { MINUTE } from "./shared";

/** A launch 12 days from now, or a code that runs out in a minute. The moment is set in the browser. */
@Component({
  selector: "app-countdown-demo",
  imports: [Button, Countdown, Icon],
  host: { class: "contents" },
  template: `
    @if (!code()) {
      <div liteCountdown [to]="to() ?? 0" [aria-label]="c.countdown.launch" [class]="cn(to() === null && 'invisible')"></div>
    } @else {
      <div class="flex flex-col items-center gap-3">
        <p class="text-small text-fg-muted">
          @if (ended()) {
            {{ c.countdown.ended }}
          } @else {
            {{ c.countdown.code }}&ngsp;
            @if (to() !== null) {
              <div
                liteCountdown
                [to]="to()"
                variant="inline"
                [units]="['minutes', 'seconds']"
                (end)="ended.set(true)"
                class="font-medium text-fg"
              ></div>
            }
          }
        </p>
        <button liteButton variant="secondary" size="sm" (click)="onButtonClick()">
          <svg [liteIcon]="bellStrokeIcon"></svg>{{ c.countdown.again }}
        </button>
      </div>
    }
  `,
})
export class CountdownDemo {
  readonly code = input(false, { transform: booleanAttribute });
  protected readonly to = signal<number | null>(null);
  protected readonly ended = signal(false);
  protected onButtonClick() {
    this.to.set(Date.now() + MINUTE);
    this.ended.set(false);
  }
  protected readonly c = c;
  protected readonly cn = cn;
  protected readonly bellStrokeIcon = bellStrokeIcon;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const frame = requestAnimationFrame(() => this.to.set(Date.now() + (this.code() ? MINUTE : 12 * 24 * 60 * MINUTE + 7 * 60 * MINUTE)));
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
