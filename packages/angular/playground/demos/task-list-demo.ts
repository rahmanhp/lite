import { booleanAttribute, Component, input } from "@angular/core";
import { type WorkStatus } from "@/components/ui/status-mark";
import { TaskList } from "@/components/ui/task-list";
import { agentDemo as c } from "@/content/agent-demo";
import { RunButton } from "./run-button";
import { useRun } from "./shared";

@Component({
  selector: "app-task-list-demo",
  imports: [RunButton, TaskList],
  host: { class: "contents" },
  template: `
    @if (error()) {
      <div
        liteTaskList
        class="max-w-120"
        [tasks]="c.tasks.map((task, i) => ({ ...task, status: i === 3 ? 'error' : i === 2 ? 'skipped' : 'done', details: i === 3 ? c.taskError : undefined, }))"
      ></div>
    } @else {
      <div class="flex w-full flex-col items-center gap-4 max-w-120">
        <div
          liteTaskList
          [tasks]="c.tasks.map((task, i) => ({ ...task, status: status(i), details: status(i) === 'running' ? task.details : undefined }))"
        ></div>
        <app-run-button [run]="run()" again></app-run-button>
      </div>
    }
  `,
})
export class TaskListDemo {
  readonly error = input(false, { transform: booleanAttribute });
  protected readonly run = useRun(() => 2, c.tasks.length, 1400);
  protected status(i: number): WorkStatus {
    return i < this.run().step ? "done" : i === this.run().step ? "running" : "pending";
  }
  protected readonly c = c;
}
