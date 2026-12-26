import { Component } from "@angular/core";
import { Kanban } from "@/components/ui/kanban";

@Component({
  selector: "app-example",
  imports: [Kanban],
  template: `
    <lite-kanban
      [(cards)]="cards"
      [columns]="[
        { id: 'todo', title: 'To do' },
        { id: 'doing', title: 'In progress', tone: 'blue', limit: 2 },
      ]"
    ></lite-kanban>
  `,
})
export class Example {}
