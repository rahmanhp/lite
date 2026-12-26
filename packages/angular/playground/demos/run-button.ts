import { booleanAttribute, Component, input } from "@angular/core";
import { playSolidIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";
import { Icon } from "@/lib/icon";

@Component({
  selector: "app-run-button",
  imports: [Button, Icon],
  host: { class: "contents" },
  template: `
    <button
      liteButton
      size="sm"
      variant="secondary"
      [aria-disabled]="run().running || undefined"
      (click)="!run().running ? run().start() : null"
    >
      <svg [liteIcon]="playSolidIcon"></svg>{{ again() ? c.runAgain : c.run }}
    </button>
  `,
})
export class RunButton {
  readonly run = input.required<{ running: boolean; start: () => void }>();
  readonly again = input(false, { transform: booleanAttribute });
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly c = c;
}
