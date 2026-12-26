import { Component } from "@angular/core";
import { TaskList } from "@/components/ui/task-list";

@Component({
  selector: "app-example",
  imports: [TaskList],
  template: `
    <div
      liteTaskList
      [tasks]="[
        { id: 'read', title: 'Read the color tokens', status: 'done' },
        { id: 'dark', title: 'Add the dark values', status: 'running', details: 'tokens/color.json' },
        { id: 'test', title: 'Run the tests' },
      ]"
    ></div>
  `,
})
export class Example {}
