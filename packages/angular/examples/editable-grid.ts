import { Component } from "@angular/core";
import { EditableGrid } from "@/components/ui/editable-grid";

@Component({
  selector: "app-example",
  imports: [EditableGrid],
  template: `
    <div
      liteEditableGrid
      [(rows)]="rows"
      aria-label="Products"
      [columns]="[
        { key: 'product', header: 'Product' },
        { key: 'stock', header: 'In stock', type: 'number' },
      ]"
    ></div>
  `,
})
export class Example {}
