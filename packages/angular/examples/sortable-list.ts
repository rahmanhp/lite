import { Component } from "@angular/core";
import { SortableList } from "@/components/ui/sortable-list";

@Component({
  selector: "app-example",
  imports: [SortableList],
  template: ` <lite-sortable-list [(items)]="tasks" aria-label="Tasks"></lite-sortable-list> `,
})
export class Example {}
