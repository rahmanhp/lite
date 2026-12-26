import { Component, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";

/** Plays an effect that runs once again, by making it new. */
@Component({
  selector: "app-again",
  imports: [Button],
  host: { class: "contents" },
  template: `
    <div [class]="cn('flex w-full flex-col items-center gap-8', userClass())">
      @for (key of [round()]; track key) {
        <div class="contents">
          <ng-content />
        </div>
      }
      <button liteButton variant="secondary" size="sm" (click)="round.set(round() + 1)">{{ c.again }}</button>
    </div>
  `,
})
export class Again {
  protected readonly round = signal(0);
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly c = c;
}
