import { booleanAttribute, Component, input } from "@angular/core";
import { Gantt } from "@/components/ui/gantt";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-gantt-demo",
  imports: [Gantt],
  host: { class: "contents" },
  template: `
    <section
      liteGantt
      [tasks]="c.gantt.tasks.map((task) => ({ ...task, after: 'after' in task ? [...task.after] : undefined }))"
      [today]="c.gantt.today"
      [readOnly]="readonly()"
      [zoom]="readonly() ? 'month' : 'week'"
    ></section>
  `,
})
export class GanttDemo {
  readonly readonly = input(false, { transform: booleanAttribute });
  protected readonly c = c;
}
