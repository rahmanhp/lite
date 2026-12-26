import { Component, computed, input, signal } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { navigationDemo as c } from "@/content/navigation-demo";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-hold-to-confirm-demo",
  imports: [HoldToConfirm, Icon],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-3">
      <lite-hold-to-confirm [tone]="tone()" (confirm)="done.set(true)" [icon]="iconContent"
        ><ng-template #iconContent>
          @if (danger()) {
            <svg [liteIcon]="trashStrokeIcon"></svg>
          }</ng-template
        >{{ danger() ? c.hold.delete : c.hold.publish }}</lite-hold-to-confirm
      >
      @if (danger()) {
        <p class="text-small text-fg-muted">{{ done() ? c.hold.deleted : c.hold.kept }}</p>
      }
    </div>
  `,
})
export class HoldToConfirmDemo {
  readonly tone = input<"primary" | "danger">("danger");
  protected readonly done = signal(false);
  protected readonly danger = computed(() => this.tone() === "danger");
  protected readonly trashStrokeIcon = trashStrokeIcon;
  protected readonly c = c;
}
