import { Component } from "@angular/core";
import { AgentCard } from "@/components/ui/agent-card";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-example",
  imports: [AgentCard, Button],
  template: `
    <article
      liteAgentCard
      name="Researcher"
      [role]="'Finds and compares sources'"
      status="running"
      activity="Reading 6 of 14 pages"
      [tools]="['Search', 'Browser']"
      [facts]="[{ label: 'Time', value: '1m 12s' }]"
      [actions]="actionsContent"
    >
      <ng-template #actionsContent>
        <button liteButton size="sm" variant="secondary">Stop</button>
      </ng-template>
    </article>
  `,
})
export class Example {}
