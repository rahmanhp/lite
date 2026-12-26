import { Component } from "@angular/core";
import { WorkflowCanvas } from "@/components/ui/workflow-canvas";

@Component({
  selector: "app-example",
  imports: [WorkflowCanvas],
  template: `
    <div class="h-90">
      <div
        liteWorkflowCanvas
        [(value)]="step"
        [steps]="[
          { id: 'form', title: 'New request', status: 'done' },
          { id: 'sort', title: 'Sort it', status: 'running' },
        ]"
        [links]="[{ from: 'form', to: 'sort' }]"
      ></div>
    </div>
  `,
})
export class Example {}
