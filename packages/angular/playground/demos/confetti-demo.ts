import { booleanAttribute, Component, input, signal } from "@angular/core";
import { confettiStrokeIcon } from "@liteds/icons-angular";
import { ConfettiButton } from "@/components/ui/confetti";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-confetti-demo",
  imports: [ConfettiButton, Icon],
  host: { class: "contents" },
  template: `
    @if (wide()) {
      <button liteConfettiButton variant="secondary" [options]="{ count: 180, spread: 130 }">{{ c.buttons.rain }}</button>
    } @else {
      <div class="flex flex-col items-center gap-4">
        <button liteConfettiButton (click)="done.set(true)"><svg [liteIcon]="confettiStrokeIcon"></svg>{{ c.buttons.confetti }}</button>
        <p role="status" class="min-h-5 text-small text-fg-muted">
          @if (done()) {
            {{ c.buttons.done }}
          }
        </p>
      </div>
    }
  `,
})
export class ConfettiDemo {
  readonly wide = input(false, { transform: booleanAttribute });
  protected readonly done = signal(false);
  protected readonly c = c;
  protected readonly confettiStrokeIcon = confettiStrokeIcon;
}
