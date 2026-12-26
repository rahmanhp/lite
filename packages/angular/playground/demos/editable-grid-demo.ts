import { Component } from "@angular/core";
import { EditableGrid } from "@/components/ui/editable-grid";
import { dataDemo as c } from "@/content/data-demo";
import { money } from "./shared";

const h = c.grid.headers;

function onEditableGridAddRow() {
  return { id: crypto.randomUUID(), product: "", kind: "", stock: null, price: null, online: false };
}

@Component({
  selector: "app-editable-grid-demo",
  imports: [EditableGrid],
  host: { class: "contents" },
  template: `
    <div
      liteEditableGrid
      [aria-label]="c.grid.label"
      [rows]="c.grid.rows"
      [columns]="[ { key: 'product', header: h.product, width: 180 }, { key: 'kind', header: h.kind, type: 'select', options: [...c.grid.kinds], width: 130 }, { key: 'stock', header: h.stock, type: 'number', width: 100, validate: (value) => (Number(value) < 0 ? c.grid.wrong : undefined) }, { key: 'price', header: h.price, type: 'number', width: 110, format: money }, { key: 'online', header: h.online, type: 'checkbox', width: 84 }, ]"
      [onAddRow]="onEditableGridAddRow"
    ></div>
  `,
})
export class EditableGridDemo {
  protected readonly c = c;
  protected readonly h = h;
  protected readonly Number = Number;
  protected readonly money = money;
  protected readonly onEditableGridAddRow = onEditableGridAddRow;
}
