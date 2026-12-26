import { Component } from "@angular/core";
import { TimePicker } from "@/components/ui/time-picker";

@Component({
  selector: "app-example",
  imports: [TimePicker],
  template: ` <div liteTimePicker [(value)]="start" aria-label="Start time"></div> `,
})
export class Example {}
