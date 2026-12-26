import { Component, signal } from "@angular/core";
import { type GanttTask, Gantt } from "@/components/ui/gantt";

@Component({
  selector: "app-example",
  imports: [Gantt],
  template: ` <section liteGantt [(tasks)]="tasks"></section> `,
})
export class Example {
  protected readonly tasks = signal<GanttTask[]>([
    { id: "brief", name: "Write the brief", start: "2026-12-14", end: "2026-12-15", progress: 100 },
    { id: "design", name: "Design the pages", start: "2026-12-16", end: "2026-12-24", after: ["brief"] },
  ]);
}
