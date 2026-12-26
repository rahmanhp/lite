import { Component } from "@angular/core";
import { Reasoning } from "@/components/ui/reasoning";

@Component({
  selector: "app-example",
  imports: [Reasoning],
  template: `
    <div liteReasoning [status]="isThinking ? 'thinking' : 'done'" [seconds]="8">
      @for (step of steps; track step.id) {
        <p>{{ step.text }}</p>
      }
    </div>
  `,
})
export class Example {}
