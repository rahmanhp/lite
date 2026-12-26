import { Component } from "@angular/core";
import { KeyValueList } from "@/components/ui/key-value-list";

@Component({
  selector: "app-example",
  imports: [KeyValueList],
  template: `
    <div
      liteKeyValueList
      [items]="[
        { label: 'Order number', value: '10482', copy: '10482' },
        { label: 'Total', value: '$148.00' },
      ]"
    ></div>
  `,
})
export class Example {}
