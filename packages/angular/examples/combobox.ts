import { Component } from "@angular/core";
import { Combobox } from "@/components/ui/combobox";

@Component({
  selector: "app-example",
  imports: [Combobox],
  template: `
    <div
      liteCombobox
      aria-label="Country"
      placeholder="Search countries"
      emptyText="No country found."
      [options]="[
        { value: 'id', label: 'Indonesia' },
        { value: 'jp', label: 'Japan' },
      ]"
    ></div>
  `,
})
export class Example {}
