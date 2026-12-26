import { Component } from "@angular/core";
import { LiveCursors } from "@/components/ui/live-cursors";

@Component({
  selector: "app-example",
  imports: [LiveCursors],
  template: `
    <div
      liteLiveCursors
      [cursors]="[{ id: 'ayu', name: 'Ayu Pratama', x: 32, y: 60, color: 'red' }]"
      [onMove]="(point) => channel.send(point)"
    >
      …
    </div>
  `,
})
export class Example {}
