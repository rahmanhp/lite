import { Component } from "@angular/core";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";

@Component({
  selector: "app-example",
  imports: [FilterChip, FilterChipMenu, FilterChips],
  template: `
    <div liteFilterChips aria-label="Filter tasks" [onClear]="clear">
      <button liteFilterChip [(pressed)]="mine">My tasks</button>
      <button liteFilterChipMenu [(value)]="status" label="Status" [options]="statuses"></button>
    </div>
  `,
})
export class Example {}
