import { booleanAttribute, Component, input, linkedSignal, numberAttribute } from "@angular/core";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { Message } from "@/components/ui/message";
import { chatDemo as c } from "@/content/chat-demo";

/** The versions of one reply; `bare` shows the switcher alone. */
@Component({
  selector: "app-branch-switcher-demo",
  imports: [BranchSwitcher, Message],
  host: { class: "contents" },
  template: `
    @if (bare()) {
      <lite-branch-switcher [(index)]="indexNow" [count]="c.versions.length" class="-ml-2"></lite-branch-switcher>
    } @else {
      <div liteMessage class="max-w-120" [actions]="actionsContent">
        <ng-template #actionsContent>
          <lite-branch-switcher [(index)]="indexNow" [count]="c.versions.length" class="-ml-2"></lite-branch-switcher> </ng-template
        >{{ c.versions[indexNow()] }}
      </div>
    }
  `,
})
export class BranchSwitcherDemo {
  readonly index = input(1, { transform: numberAttribute });
  readonly bare = input(false, { transform: booleanAttribute });
  protected readonly indexNow = linkedSignal(() => this.index());
  protected readonly c = c;
}
