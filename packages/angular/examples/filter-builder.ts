import { Component, signal } from "@angular/core";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";

@Component({
  selector: "app-example",
  imports: [FilterBuilder],
  template: `
    <div
      liteFilterBuilder
      [(value)]="filters"
      [fields]="[
        { id: 'name', label: 'Name', type: 'text' },
        { id: 'status', label: 'Status', type: 'select', options: [{ value: 'open', label: 'Open' }] },
      ]"
    ></div>
  `,
})
export class Example {
  protected readonly filters = signal<FilterGroup>({ id: "root", match: "all", rules: [] });
}
