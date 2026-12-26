import { Component } from "@angular/core";
import { RunTimeline } from "@/components/ui/run-timeline";

@Component({
  selector: "app-example",
  imports: [RunTimeline],
  template: `
    <div
      liteRunTimeline
      [now]="elapsed"
      [spans]="[
        { id: 'plan', name: 'Plan the work', kind: 'model', start: 0, end: 2400 },
        { id: 'search', name: 'Search the web', kind: 'tool', start: 2700 },
      ]"
    ></div>
  `,
})
export class Example {}
