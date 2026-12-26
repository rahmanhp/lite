import { booleanAttribute, Component, input, signal } from "@angular/core";
import { magnifyingStrokeIcon, pencilStrokeIcon } from "@liteds/icons-angular";
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";
import { agentDemo as c } from "@/content/agent-demo";
import { Icon } from "@/lib/icon";

const { research, writer } = c.agents;

@Component({
  selector: "app-agent-card-demo",
  imports: [AgentCard, Button, Icon],
  host: { class: "contents" },
  template: `
    @if (waiting()) {
      <article
        liteAgentCard
        class="max-w-100"
        [name]="writer.name"
        [role]="writer.role"
        status="waiting"
        [activity]="writer.activity"
        [icon]="iconContent"
        [actions]="actionsContent"
      >
        <ng-template #iconContent> <svg [liteIcon]="pencilStrokeIcon"></svg> </ng-template
        ><ng-template #actionsContent>
          <button liteButton size="sm">{{ c.agents.answer }}</button>
        </ng-template>
      </article>
    } @else {
      <article
        liteAgentCard
        class="max-w-100"
        [name]="research.name"
        [role]="research.role"
        [status]="stopped() ? 'skipped' : 'running'"
        [activity]="research.activity"
        [tools]="[...research.tools]"
        [facts]="[...research.facts]"
        [icon]="iconContent2"
        [actions]="actionsContent2"
      >
        <ng-template #iconContent2> <svg [liteIcon]="magnifyingStrokeIcon"></svg> </ng-template
        ><ng-template #actionsContent2>
          <button liteButton size="sm" variant="secondary" (click)="stopped.set(!stopped())">
            {{ stopped() ? c.run : c.agents.stop }}
          </button>
        </ng-template>
      </article>
    }
  `,
})
export class AgentCardDemo {
  readonly waiting = input(false, { transform: booleanAttribute });
  protected readonly stopped = signal(false);
  protected readonly writer = writer;
  protected readonly pencilStrokeIcon = pencilStrokeIcon;
  protected readonly c = c;
  protected readonly research = research;
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
}
