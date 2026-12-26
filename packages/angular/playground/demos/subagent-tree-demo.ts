import { Component, signal } from "@angular/core";
import { SubagentTree } from "@/components/ui/subagent-tree";
import { agentDemo as c } from "@/content/agent-demo";

@Component({
  selector: "app-subagent-tree-demo",
  imports: [SubagentTree],
  host: { class: "contents" },
  template: ` <ul liteSubagentTree selectable [(value)]="open" class="max-w-120" [agents]="c.tree"></ul> `,
})
export class SubagentTreeDemo {
  protected readonly open = signal("research");
  protected readonly c = c;
}
