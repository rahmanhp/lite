import { Component } from "@angular/core";
import { DatePicker } from "@/components/ui/date-picker";

@Component({
  selector: "app-example",
  imports: [DatePicker],
  template: `
    <button liteDatePicker aria-label="Due date" placeholder="Pick a date"></button>
    <button liteDatePicker mode="range" aria-label="Trip dates" placeholder="Pick dates"></button>
  `,
})
export class Example {}
