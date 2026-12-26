import { booleanAttribute, Component, input, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

@Component({
  selector: "app-swipe-to-confirm-demo",
  imports: [Button, SwipeToConfirm],
  host: { class: "contents" },
  template: `
    @if (disabled()) {
      <div liteSwipeToConfirm [label]="c.swipe.disabled" disabled [onConfirm]="() => undefined"></div>
    } @else {
      <div class="flex w-full flex-col items-center gap-4">
        @for (key of [round()]; track key) {
          <div liteSwipeToConfirm [label]="c.swipe.label" [onConfirm]="onSwipeToConfirmConfirm"></div>
        }
        <button liteButton variant="ghost" size="sm" [class]="cn(!paid() && 'invisible')" (click)="onButtonClick()">
          {{ c.again }}
        </button>
      </div>
    }
  `,
})
export class SwipeToConfirmDemo {
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly round = signal(0);
  protected readonly paid = signal(false);
  protected readonly onSwipeToConfirmConfirm = () => {
    return new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => this.paid.set(true));
  };
  protected onButtonClick() {
    this.round.set(this.round() + 1);
    this.paid.set(false);
  }
  protected readonly c = c;
  protected readonly cn = cn;
}
