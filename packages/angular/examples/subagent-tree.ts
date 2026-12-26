import { Component } from "@angular/core";
import { SubagentTree } from "@/components/ui/subagent-tree";

@Component({
  selector: "app-example",
  imports: [SubagentTree],
  template: `
    <ul
      liteSubagentTree
      selectable
      [(value)]="open"
      [agents]="[
        { id: 'lead', name: 'Lead', status: 'running', children: [{ id: 'research', name: 'Researcher', status: 'done', time: '1m 12s' }] },
      ]"
    ></ul>
  `,
})
export class Example {}
